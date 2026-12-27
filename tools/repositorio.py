"""Control del árbol público. El contenido de uso se revisa aparte al empaquetar."""
from pathlib import Path
import json, os, re, subprocess, sys
import yaml
from privacidad import PROJECT, TOOLS, ALLOWED, SITE, URL, compact, private_terms, require, review_patterns

EXCLUDE = {".git", ".venv", "node_modules", "__pycache__", "release", ".pytest_cache",
           ".cache", ".idea", ".vscode", "coverage", "playwright-report", "test-results"}
ROOT_FILES = {".gitattributes", ".gitignore", "DESARROLLO.md", "generar-skill.bat",
              "requirements.in", "requirements.txt", "package.json", "package-lock.json"}
DEV_TREE = {
    "tools": {".cjs",".js",".md",".txt",".json",".html",".py"},
    "tests": {".cjs",".md",".py"},
    ".github": {".yml",".md"},
}
EXTRA_URLS = {"https://example.invalid",
              "https://www.ntia.gov/sites/default/files/publications/vex_one-page_summary_0.pdf"}

def usage_files():
    files=(TOOLS/"inventario.txt").read_text(encoding="utf-8").splitlines()
    return set(files) | {f"references/specialists/{i:02}.md" for i in range(1,201)}

def inventory(root):
    files=set()
    for folder, dirs, names in os.walk(root):
        here=Path(folder)
        for name in dirs + names:
            path=here/name
            require(not path.is_symlink() and not getattr(path,"is_junction",lambda:False)(),
                    "No se admiten enlaces simbólicos en las fuentes")
        dirs[:]=[d for d in dirs if d not in EXCLUDE]
        for name in names:
            if name==".git" and here==root: continue
            files.add((here/name).relative_to(root).as_posix())
    if (root/".git").exists():
        tracked=subprocess.check_output(["git","ls-files","-z"],cwd=root).decode("utf-8")
        reviewed=set(filter(None,tracked.split("\0")))
        require(reviewed<=files,"Hay archivos versionados ausentes o en carpetas excluidas")
        modes=subprocess.check_output(["git","ls-files","--stage","-z"],cwd=root)
        require(all(not entry or entry.startswith((b"100644 ",b"100755 ")) for entry in modes.split(b"\0")),
                "Hay enlaces o submódulos en el índice")
    return files

def check_file(name, raw, terms):
    p=Path(name)
    require(name in ROOT_FILES or (
        len(p.parts)>1 and p.suffix in DEV_TREE.get(p.parts[0],set())
        and re.fullmatch(r"[a-zA-Z0-9._/-]+",name)
        and not any(part.startswith(".") or part.lower() in {"private","privado","secrets"} for part in p.parts[1:])),
        "Archivo de autor fuera de las rutas previstas")
    require(b"\x00" not in raw and raw, "Contenido no textual o vacío")
    text=raw.decode("utf-8")
    if terms:
        normalized=compact(name+"\n"+text)
        require(not any(term in normalized for term in terms),"Identificador reservado en fuentes")
    review_patterns(raw.lower())
    for item in URL.finditer(raw):
        url=item[0].decode()
        package=name=="package-lock.json" and re.fullmatch(
            "https" r"://registry\.npmjs\.org/(playwright(?:-core)?|fsevents)/-/\1-\d+\.\d+\.\d+\.tgz",url)
        require(url in ALLOWED or url in EXTRA_URLS or package, "Enlace de desarrollo sin revisar")
    if p.suffix==".json":json.loads(text)
    if p.suffix==".yml":yaml.load(text,Loader=yaml.BaseLoader)

def check_workflow(text):
    flow=yaml.load(text,Loader=yaml.BaseLoader)
    require(set(flow["on"])=={"pull_request","push","workflow_dispatch"},"Disparadores inesperados")
    require(flow["permissions"]=={"contents":"read"},"Permisos de validación excesivos")
    jobs=flow["jobs"]
    require(set(jobs)=={"comprobar","publicar"},"Trabajos inesperados")
    verify,release=jobs["comprobar"],jobs["publicar"]
    require("permissions" not in verify and release["permissions"]=={"contents":"write"} and
            release["needs"]=="comprobar" and release["if"]==
            "github.event_name == 'push' && github.ref_type == 'tag' && startsWith(github.ref, 'refs/tags/v')",
            "Revisar el aislamiento del publicador")
    require("secrets." not in text and "pull_request_target" not in text,"Flujo con acceso sensible")
    for job in jobs.values():
        for step in job["steps"]:
            if "uses" in step:
                require(re.fullmatch(r"actions/(checkout|setup-node|setup-python|upload-artifact|download-artifact)@[a-f0-9]{40}",step["uses"]),
                        "Acción sin versión inmutable o sin revisar")
                if step["uses"].startswith("actions/checkout@"):
                    require(step["with"]["persist-credentials"]=="false" and job is verify,"Credenciales persistentes")
    require(any("tools/verificar.py" in s.get("run","") for s in verify["steps"]),"Falta la comprobación integral")
    require("--verify-tag" in release["steps"][-1]["run"] and "sha256sum" in release["steps"][-1]["run"],"Falta verificar la entrega")

def check():
    files=inventory(PROJECT)
    public=usage_files()
    required=public | ROOT_FILES | {".github/workflows/revision.yml",".github/ISSUE_TEMPLATE/mejora.yml",
        ".github/ISSUE_TEMPLATE/error.yml",".github/PULL_REQUEST_TEMPLATE.md","tests/privacidad.py"}
    require(required<=files,"Faltan archivos públicos o de mantenimiento")
    require(len(files)==len({s.casefold() for s in files}),"Rutas con mayúsculas incompatibles")
    require(not any(name.startswith(("tools/","tests/",".github/")) for name in public),"Mezcla de fuentes y distribución")
    terms=private_terms()
    for name in sorted(files-public):
        try:check_file(name,(PROJECT/name).read_bytes(),terms)
        except (ValueError,UnicodeError) as err:
            raise ValueError(f"Archivo de desarrollo {sorted(files-public).index(name)+1} · {err}") from None
    check_workflow((PROJECT/".github/workflows/revision.yml").read_text(encoding="utf-8"))
    version=(PROJECT/"VERSION").read_text(encoding="utf-8").strip()
    require(bool(re.fullmatch(r"\d+\.\d+\.\d+",version)),"Versión incorrecta")
    pkg=json.loads((PROJECT/"package.json").read_bytes())
    lock=json.loads((PROJECT/"package-lock.json").read_bytes())
    require(pkg.get("private") is True and pkg["version"]==lock["version"]==lock["packages"][""]["version"]==version,
            "Versiones incompatibles")
    require(pkg["devDependencies"]==lock["packages"][""]["devDependencies"] and
            all(dep.get("integrity","").startswith("sha512-") for k,dep in lock["packages"].items() if k),
            "Revisar las dependencias de desarrollo")
    require(b"\r" not in (PROJECT/"OPEN-CONFIGURATOR.command").read_bytes(),"El lanzador de macOS necesita líneas LF")
    print(f"Fuentes de desarrollo comprobadas · {len(files-public)} archivos. Distribución a verificar · {len(public)}.")
    return files

if __name__=="__main__":
    try:check()
    except ValueError as exc:sys.exit(str(exc))
