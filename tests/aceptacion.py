"""Prueba del ZIP de uso con expedientes ficticios y, opcionalmente, fuentes públicas."""
from pathlib import Path
import csv, io, json, os, re, subprocess, sys, tempfile, zipfile
from pypdf import PdfReader

if not __debug__:
    raise RuntimeError("Ejecutar Python sin -O")
src = Path(__file__).resolve().parents[1]
version = (src / "VERSION").read_text().strip()
commands = set()
with tempfile.TemporaryDirectory(prefix="security_studio_") as folder:
    tmp = Path(folder).resolve()
    root = tmp / "security-studio"
    with zipfile.ZipFile(src / "release" / ("security-studio-" + version + ".zip")) as z:
        names = z.namelist()
        assert len(set(names)) == len(names) and not z.testzip()
        for name in names:
            assert re.fullmatch(r"security-studio/[a-zA-Z0-9._/-]+", name)
            assert root in (tmp / name).resolve().parents
            assert z.read(name) == (src / name.split("/", 1)[1]).read_bytes(), name
        z.extractall(tmp)
    links = 0
    for f in root.rglob("*.md"):
        for link in re.findall(r"\]\(([^)]+)\)", f.read_text(encoding="utf-8")):
            if not link.startswith(("https:", "http:", "#")):
                assert (f.parent / link.split("#")[0]).is_file(), (f, link)
                links += 1
    print(len(names), "archivos idénticos y", links, "enlaces locales comprobados")
    def cli(*args, raw=False):
        commands.add(args[0])
        b = subprocess.check_output(["node", "scripts/studio.cjs", *args], cwd=root,
                                    env=dict(os.environ, SECURITY_STUDIO_PYTHON=sys.executable))
        return b.decode("utf-8") if raw else json.loads(b)
    a, b, c = ("assets/" + k + ".json" for k in ("publicacion","correccion","recaida"))
    assert len(cli("incidentes")) == 24
    assert cli("incidente","tenant")["decision"] == "MANTENER ABIERTO"
    assert cli("incidente","assets/incidente.json")["decision"] == "PROPONER REVISIÓN HUMANA DE CIERRE"
    assert cli("calidad")["integrityErrors"] == []
    assert cli("calidad","assets/calidad.json")["counts"]["FN"] == 1
    assert all(v["state"] == "NV" for v in cli("avisos","assets/avisos.json")["result"])
    assert len(cli("departamentos")) == 22 and len(cli("expertos")) == 200
    assert len(cli("ciclo")) == 42 and len(cli("marcos")) == 30
    cases = cli("casos")
    assert len(cases) == 1500 and all(t["sintético"] and t["contraste"] and t["acción"] and t["mínimo"] for t in cases)
    assert cli("preparacion","360","nginx")["unknown"] == []
    assert "T11" in cli("plan","360","PHP 8.3-FPM")["profiles"]
    assert cli("buscar","FileVault")
    assert cli("ficha","SEC-T11-04")["nivelMínimo"] == "L3"
    assert not cli("protocolo","SEC-T135-01")["executionAuthorized"]
    assert len(cli("agenda","assets/agenda.json")) == 10
    assert set(["P06","P08","P09"]) <= set(cli("turno","F04","nginx")["profiles"])
    assert cli("impacto",a,"datos")
    assert cli("balance",a)
    assert "Entrega-ficticia" in cli("cartera",a,"assets/demo.json",raw=True)
    assert cli("comparar",a,b)
    assert "BLOQUEADO" in cli("historico",a,b,c,raw=True)
    assert cli("respuesta",a)["findings"]
    assert cli("supervisar",a)["historyReviewed"] is False
    supervision = cli("supervisar",a,b,c)
    assert supervision["historyReviewed"] and supervision["holds"] and not supervision["executionAuthorized"]
    findings = cli("seguimiento",a,b,c)["findings"]
    case = next(x for x in findings if x["id"] == "SEC-B01-03")
    assert [r["state"] for r in case["history"]] == ["ABIERTO","CIERRE HUMANO DECLARADO","REABIERTO"]
    learning = cli("aprender","assets/propuesta.json")
    assert not learning["applied"] and learning["status"] == "PENDIENTE DE AUTORIZACIÓN"
    tag = "ENTORNO-UNICO-192"
    snapshot = json.loads((root / a).read_text(encoding="utf-8"))
    for asset in snapshot["assets"]:
        asset["environment"] = tag
        for row in asset["results"]:
            row["environment"] = tag
    sample = tmp / "entorno.json"
    sample.write_text(json.dumps(snapshot), encoding="utf-8")
    report = cli("informe",sample)
    assert all(t["environment"] == tag for t in report["scope"])
    assert tag in cli("html",sample,raw=True)
    table = list(csv.DictReader(io.StringIO(cli("csv",sample,raw=True))))
    assert len(table) == len(report["rows"]) and all(x["environment"] == tag and x["catalogVersion"] == version for x in table)
    pdf = tmp / "entorno.pdf"
    cli("pdf",sample,pdf,raw=True)
    def fulltext(file):
        return "".join("".join(page.extract_text().split()) for page in PdfReader(file).pages)
    assert tag in fulltext(pdf) and version in fulltext(pdf)
    example = tmp / "ejemplo.pdf"
    cli("pdf",a,example,raw=True)
    assert fulltext(example) == fulltext(root / "assets/ejemplo.pdf")
    print(len(table),"filas CSV, etiqueta de entorno en JSON/HTML/CSV/PDF, ejemplo PDF reproducido")
    if "--fuentes" in sys.argv:
        feeds = cli("fuentes","all")
        assert len(feeds) == 3 and all(x["state"] == "CONSULTADA" and x["items"] for x in feeds)
    else:
        feeds = []
    cache = tmp / "fuentes.json"
    cache.write_text(json.dumps(feeds), encoding="utf-8")
    assert len(cli("vigencia",cache)) == len(feeds)
    expected = set(re.findall(r"cmd==='([^']+)'",(root / "scripts/studio.cjs").read_text(encoding="utf-8")))
    assert expected - commands == (set() if feeds else {"fuentes"})
    print(len(commands),"órdenes probadas en una distribución limpia")

