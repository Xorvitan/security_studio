"""Revisa el archivo exacto que se distribuye. No imprime los datos detectados."""
from pathlib import Path
from io import BytesIO
from hashlib import sha256
from urllib.parse import unquote
from zipfile import ZipFile
from pypdf import PdfReader
import json, os, re, sys, unicodedata, posixpath

TOOLS = Path(__file__).resolve().parent
PROJECT = TOOLS.parent
PREFIX = "security-studio/"
SITE = "https://www.xorvitan.com"
# Único correo publicable, y solo en README.md. Partido para que el filtro revise este archivo.
CONTACT = re.compile(rb"(?<![a-z0-9._%+-])info" rb"@xorvitan\.com(?![a-z0-9_@-]|\.[a-z0-9])")
ALLOWED = set((TOOLS / "enlaces-publicos.txt").read_text(encoding="utf-8").splitlines())
PDF = json.loads((TOOLS / "pdf-revisados.json").read_text(encoding="utf-8"))
URL = re.compile(rb"""(?:https?|ftps?|file|sftp|ssh|smb|wss?)://[^\s"')<>\x60\]]+""", re.I)
CHECKS = [
    ("correo", rb"(?<![a-z0-9._%+-])[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,63}\b"),
    ("IPv4", rb"(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])"),
    ("IPv6 local", rb"\b(?:f[cd][a-f0-9]{2}|fe[89ab][a-f0-9]):[a-f0-9:]*:"),
    ("ruta local", rb"(?<![a-z0-9\\])[a-z]:[\\/]|/(?:home|users|mnt|volumes)/[^/\s]+|\\\\[a-z0-9_.-]+\\|//[a-z0-9_.-]+/(?:users|share|data\d*)/"),
    ("identidad del sistema", rb"(?:\bs-1-5-21-\d{4,}|(?:desktop|laptop)-[a-z0-9]{6,}\b|\b(?:[a-f\d]{2}:){5}[a-f\d]{2}\b)"),
    ("clave", rb"-----begin (?:[a-z0-9 ]+ )?private key-----|\b(?:akia|asia)[a-z0-9]{16}\b|\b(?:sk[-_]|gh[pousr]_|github_pat_|xox[baprs]-|aiza)[a-z0-9_-]{16,}"),
    ("credencial", rb"""(?:passw(?:or)?d|contras[e\xc3\xb1]+a|clave|api[-_]?key|client[-_]?secret|secret|token|password|access[-_]?key)["']?\s*[:=]\s*["']?[^\s"'<>{},]{3,}|(?:bearer|basic)\s+[a-z0-9+/_.=-]{12,}|\beyj[\w-]{10,}\.[\w-]{8,}\.[\w-]{8,}"""),
    ("conexión", rb"""(?:postgres(?:ql)?|mysql|redis|amqps?|mongodb(?:\+srv)?)://|[a-z0-9]+://[^/\s"']{1,100}@|(?:mailto|tel):[^\s<]"""),
    ("destino sin revisar", rb"""(?:href|src|action)\s*=\s*['"]\s*(?://|javascript:|data:)|\]\(//"""),
]
CHECKS = [(name, re.compile(pat)) for name, pat in CHECKS]

def require(ok, message):
    if not ok:
        raise ValueError(message)

DROP=bytes(x for x in range(256) if not 97<=x<=122 and not 48<=x<=57)
def compact(text):
    return unicodedata.normalize("NFKD",text).encode().lower().translate(None,DROP)

def private_terms():
    """Una revisión privada adicional solo se activa por elección explícita."""
    location = os.getenv("SECURITY_STUDIO_DENYLIST")
    if location is None:
        return set()
    try:
        path = Path(location).expanduser().resolve(strict=True)
        require(not path.is_relative_to(PROJECT), "Guarda la lista fuera del proyecto")
        lines = path.read_text(encoding="utf-8-sig").splitlines()
    except (OSError, UnicodeError, RuntimeError):
        raise ValueError("No se pudo leer la lista indicada") from None
    terms = {compact(line) for line in lines if line.strip()}
    require(bool(terms) and all(len(term)>=3 for term in terms), "Lista vacía o inválida")
    return terms

def review_patterns(low, suffix=""):
    for reason, pattern in CHECKS:
        if reason=="conexión" and not any(m in low for m in (b"://", b"mailto" b":", b"tel" b":")): continue
        if reason=="destino sin revisar" and not any(m in low for m in (b"href",b"src",b"action",b"]" b"(//")): continue
        if reason=="IPv6 local" and b"fe" not in low and b"fd" not in low and b"fc" not in low: continue
        if reason=="correo" and b"@" not in low: continue
        if reason=="IPv4" and not re.search(rb"\d\.\d+\.",low): continue
        if reason=="ruta local" and not any(k in low for k in (b":/",b":\\",b"\\\\",b"/home" b"/",b"/users" b"/",b"/mnt" b"/",b"/volumes" b"/",b"//")): continue
        if pattern.search(low):
            raise ValueError(reason+suffix)

def without_contact(low, name):
    return CONTACT.sub(b" ", low) if name=="README.md" else low

def inspect_text(text, name, terms, urls):
    if terms:
        normalized=compact(text)
        require(not any(term in normalized for term in terms), "identificador reservado")
    raw = text.encode("utf-8")
    low = raw.lower()
    require(b"\x00" not in low, "contenido binario")
    review_patterns(without_contact(low, name))
    for m in URL.finditer(raw):
        url = m[0].decode("utf-8")
        require(url in ALLOWED and url.startswith("https://"), "enlace sin validar")
        require(url != SITE or name=="README.md", "web corporativa fuera de la presentación")
        urls.add(url)
    if re.search(rb"""(?:%[0-9a-f]{2}|\\u00[0-9a-f]{2}|\\/)""", low):
        plain = re.sub(r"\\u(00[0-9a-fA-F]{2})",lambda m:chr(int(m[1],16)),unquote(text).replace(r"\/","/"))
        if plain!=text:
            if terms:
                normalized=compact(plain)
                require(not any(term in normalized for term in terms), "identificador codificado")
            decoded = plain.lower().encode()
            review_patterns(without_contact(decoded, name), " codificado")
            if len(URL.findall(decoded))!=len(URL.findall(low)):
                raise ValueError("enlace codificado")

def read_pdf(name, blob):
    require(name in PDF, "PDF sin revisar")
    r = PdfReader(BytesIO(blob), strict=True)
    require(not r.is_encrypted and not r.attachments and len(r.pages)==5, "PDF con estructura inesperada")
    metadata = dict(r.metadata or {})
    require(set(metadata)=={"/Author","/Title"} and metadata["/Author"]=="Security Studio", "metadatos PDF")
    require(not any(k in r.root_object for k in ("/Metadata","/AcroForm","/OpenAction","/AA","/Names")), "PDF con contenido adicional")
    require(all(not p.get("/Annots") and not p.get("/AA") for p in r.pages), "anotaciones PDF")
    text = "\n".join([str(metadata)]+[p.extract_text() for p in r.pages])
    require(sha256(blob).hexdigest()==PDF[name], "PDF distinto del revisado")
    return text

def local_target(name, href, inventory):
    if href.startswith("https://"):
        require(href in ALLOWED,"web sin aprobar")
        return None
    target=unquote(href.split("#",1)[0])
    require(not any(c in target for c in ("\\",":","\x00","?","%")) and not target.startswith("/"),"enlace absoluto o ambiguo")
    path=posixpath.normpath(posixpath.join(posixpath.dirname(name),target)) if target else name
    require(path in inventory,"enlace externo al paquete o inexistente")
    return path

def review_links(name,text,inventory):
    links=[]
    if name.endswith(".md"):
        for href in re.findall(r"\]\(([^)]+)\)",text):
            dest=local_target(name,href,inventory)
            if dest and not href.startswith("#"):
                links.append(dest)
    if name.endswith(".html"):
        for href in re.findall(r"""(?:href|src|action)\s*=\s*["']([^"']+)""",text,re.I):
            if href in {"references/specialists/","references/departments/"}:
                require(any(f.startswith(href) for f in inventory),"directorio de fichas ausente")
            else:
                local_target(name,href,inventory)
            if href.startswith("#"):
                require('id="'+href[1:]+'"' in text, "sección inexistente")
    return links

def audit(payload):
    terms = private_terms()
    files = (TOOLS/"inventario.txt").read_text(encoding="utf-8").splitlines()
    files += [f"references/specialists/{i:02}.md" for i in range(1,201)]
    urls=set()
    internal=[]
    inventory=set(files)
    with ZipFile(BytesIO(payload)) as z:
        require(not z.comment and z.namelist()==[PREFIX+f for f in files] and len(files)==len(set(f.lower() for f in files)), "inventario ZIP")
        require({"LICENSE","README.md","SKILL.md",*PDF}<=set(files),"faltan documentos")
        manifest=json.loads(z.read(PREFIX+"references/integridad.json"))
        require(set(manifest)==set(files)-{"references/integridad.json"},"manifiesto incompleto")
        for entry,name in zip(z.infolist(),files):
            require(re.fullmatch(r"[a-zA-Z0-9._/-]+",name) and not re.search(r"(^|/)\.|//|^/|^(tools|tests|release)/",name), "ruta no distribuible")
            require(not any(t in compact(name) for t in terms), "nombre reservado en el inventario")
            require(not entry.extra and not entry.comment and entry.date_time==(2024,1,1,0,0,0) and entry.external_attr>>28==8, "metadatos ZIP")
            require(Path(name).suffix in {".pdf",".md",".json",".ndjson",".bat",".command",".cjs",".py",".yaml",".html"} or name in {"LICENSE","VERSION"}, "tipo no aprobado")
            blob=z.read(entry)
            try:
                text=read_pdf(name,blob) if name.endswith(".pdf") else blob.decode("utf-8")
                internal.extend(review_links(name,text,inventory))
                inspect_text(text,name,terms,urls)
                if name=="LICENSE":
                    require(text.startswith("MIT License\n\nCopyright (c) 2026 XORVITAN, SL\n") and "sell copies" in " ".join(text.split()),"licencia MIT")
                if name=="README.md":
                    require("XORVITAN, SL" in text and SITE in text and "(LICENSE)" in text, "presentación incompleta")
                if name in manifest:
                    require(sha256(blob).hexdigest()==manifest[name],"integridad")
            except UnicodeError:
                raise ValueError(name+" contiene texto no válido") from None
            except ValueError as exc:
                raise ValueError(f"{name} · {exc}") from None
        require(urls==ALLOWED,"la lista de referencias no coincide con la revisada")
    print(f"{len(internal)} referencias locales en Markdown a {len(set(internal))} archivos del paquete")
    print(f"Privacidad OK · {len(files)} archivos · {len(PDF)} PDF · {len(urls)-1} URL de referencia y 1 corporativa")

if __name__=="__main__":
    try:
        require(len(sys.argv)==2, "Indica el ZIP o usa - para leer la entrada")
        audit(sys.stdin.buffer.read() if sys.argv[1]=="-" else Path(sys.argv[1]).read_bytes())
    except ValueError as exc:
        sys.exit(f"Distribución bloqueada · {exc}")

