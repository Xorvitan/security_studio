"""Reproduce las comprobaciones de entrega del repositorio de principio a fin."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import os, sys, tempfile, subprocess
from repositorio import PROJECT, check, require

def step(*args):
    print("→",*map(str,args[1:3]),flush=True)
    subprocess.run(args,cwd=PROJECT,env=env,check=True)

def hashes(files):
    return {f:sha256((PROJECT/f).read_bytes()).digest() for f in files}

def validate():
    if not __debug__:
        sys.exit("Ejecuta Python sin optimización")
    version=(PROJECT/"VERSION").read_text(encoding="utf-8").strip()
    reviewed=check()
    original=hashes(reviewed)
    step("node","tools/build.cjs")
    after=hashes(reviewed)
    if after!=original:
        changed=[f for f in sorted(original) if after[f]!=original[f]]
        sys.exit("Hay derivados sin actualizar. Revisa la compilación y repite la prueba. Cambios en "+", ".join(changed[:10]))
    cases=sorted(p.relative_to(PROJECT).as_posix() for p in (PROJECT/"tests/regression").glob("*.test.cjs"))
    require(len(cases)>=7,"Faltan pruebas funcionales")
    step("node","--test","--test-reporter=dot",*cases)
    for name in ("privacidad","repositorio_publico","bloqueo"):
        step(sys.executable,"-B",f"tests/{name}.py")
    step("node","tools/empaquetar.cjs")
    artifact=PROJECT/"release"/f"security-studio-{version}.zip"
    digest=sha256(artifact.read_bytes()).hexdigest()
    require(Path(str(artifact)+".sha256").read_text(encoding="ascii")==digest+"  "+artifact.name+"\n","Huella de entrega incorrecta")
    step(sys.executable,"-B","tests/aceptacion.py")
    with tempfile.TemporaryDirectory(prefix="studio verificaciones ") as work:
        with ZipFile(artifact) as package:
            root=Path(work)/"security-studio"
            for item in package.namelist():
                require((Path(work)/item).resolve().is_relative_to(root.resolve()),"Ruta no válida en el ZIP")
            package.extractall(work)
        step("node","tests/matriz.cjs",str(root))
        step("node","tests/mapa.cjs",str(root/"FEATURE-MAP.html"))
    require(hashes(reviewed)==original,"La prueba alteró los archivos de origen")
    require(sha256(artifact.read_bytes()).hexdigest()==digest,"La entrega cambió durante las pruebas")
    print("Verificación completa",version,digest,flush=True)

if __name__=="__main__":
    env=dict(os.environ,SECURITY_STUDIO_PYTHON=sys.executable,PYTHONUTF8="1",PYTHONDONTWRITEBYTECODE="1")
    try:
        validate()
    except ValueError as exc:
        sys.exit(str(exc))
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.returncode or 1)
