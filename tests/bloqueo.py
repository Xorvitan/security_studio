"""Prueba integral de rechazo antes de escribir en release, sin modificar la copia de autor."""
from pathlib import Path
import tempfile, shutil, subprocess, sys, os

src=Path(__file__).resolve().parents[1]
env=dict(os.environ,SECURITY_STUDIO_PYTHON=sys.executable,PYTHONUTF8="1")
with tempfile.TemporaryDirectory() as temp:
    parent=Path(temp).resolve()
    root=parent/"security-studio"
    shutil.copytree(src,root,ignore=shutil.ignore_patterns("release",".git","__pycache__","node_modules",".venv",".cache"))
    env.pop("SECURITY_STUDIO_DENYLIST",None)
    page=root/"SKILL.md"
    with page.open("a",encoding="utf-8") as f:
        f.write("\ncontacto"+"@"+"example.invalid\n")
    subprocess.run(["node","tools/build.cjs"],cwd=root,env=env,check=True)
    r=subprocess.run(["node","tools/empaquetar.cjs"],cwd=root,env=env,capture_output=True)
    if r.returncode==0 or "SKILL.md · correo" not in r.stderr.decode("utf-8","replace"):
        raise RuntimeError("No se obtuvo el bloqueo de privacidad esperado")
    if list((root/"release").glob("*")) or b"contacto@" in r.stderr:
        raise RuntimeError("Se guardó un archivo o se mostró la muestra en el aviso")
    print("Copia con correo sintético rechazada tras recompilar. Sin ZIP ni datos en la alerta.")

