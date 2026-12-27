"""Genera un candidato para revisión humana fuera del repositorio."""
from hashlib import sha256
from pathlib import Path
import os, subprocess, sys, tempfile
from pypdf import PdfReader, PdfWriter

root = Path(__file__).resolve().parents[1]
if len(sys.argv) != 2:
    sys.exit("Indica un PDF nuevo fuera del proyecto")
dest = Path(sys.argv[1]).resolve()
if dest.suffix.lower() != ".pdf" or dest.is_relative_to(root) or dest.exists():
    sys.exit("El destino debe ser un PDF nuevo fuera del proyecto")
with tempfile.TemporaryDirectory() as td:
    raw = Path(td)/"entrada.pdf"
    subprocess.run(["node","scripts/studio.cjs","pdf","assets/publicacion.json",str(raw)],
                   cwd=root, env=dict(os.environ, SECURITY_STUDIO_PYTHON=sys.executable),
                   stdout=subprocess.DEVNULL, check=True)
    reader = PdfReader(raw)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    writer.metadata = {"/Title":reader.metadata.title, "/Author":"Security Studio"}
    with dest.open("xb") as out:
        writer.write(out)
    clean = PdfReader(dest,strict=True)
    if [p.extract_text() for p in reader.pages] != [p.extract_text() for p in clean.pages]:
        sys.exit("El texto del candidato no coincide")
    print(len(clean.pages),"páginas. Revisa el contenido antes de aprobar esta huella.")
    print(sha256(dest.read_bytes()).hexdigest())
