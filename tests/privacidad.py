"""Pruebas locales. Las muestras son ficticias y nunca se agregan a la entrega."""
import sys, unittest, zipfile, io, json
from pathlib import Path
from pypdf import PdfReader, PdfWriter
base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/"tools"))
import privacidad as g

class PrivacyCheck(unittest.TestCase):
    def test_patterns(self):
        # Ejemplos generados en memoria, con nombres ficticios y dominios reservados.
        ip=lambda *octets:".".join(map(str,octets))
        bs=chr(92)
        scheme="https"+"://"
        bad=[
          "alguien"+"@"+"example.invalid","test"+"%40"+"example.invalid",ip(192,168,10,8),ip(10,3,2,1),
          ip(172,20,1,4),"fd45"+":cafe::22","Q:"+bs+bs.join(["Users","prueba","Desktop"]),"R:"+"/documentos",
          bs*2+bs.join(["datos","unidad","carpeta"]),"/Users"+"/prueba/archivo","/home"+"/prueba/log",
          "password"+"='ejemplo'","contraseña"+"=ejemplo","token"+":valor-de-prueba",
          "-----BEGIN "+"PRIVATE KEY-----","ghp_"+"q"*25,"Bearer "+"x"*20,
          scheme+"example.invalid",scheme+"github.com/desconocido/proyecto",
          scheme+"www.nist.gov/pagina-no-revisada",scheme+"www.nist.gov"+"@"+"invalid.example/a",
          "Nombre-Interno","nombre interno", "NOMBREINTERNO",r"N\u006fmbreInterno",
          g.SITE,"//datos"+"/share/datos",'<a href="'+'//example.invalid">',
          "mailto"+":privado","S-1-5-21-"+"555555-66666", "DESKTOP-"+"ABC1234", "sk-"+"a"*30
        ]
        for n,value in enumerate(bad):
            with self.subTest(case=n):
                with self.assertRaises(ValueError):
                    g.inspect_text(value,"archivo.md",{b"nombreinterno"},set())
        for term in g.private_terms():
            with self.assertRaises(ValueError):
                g.inspect_text(term.decode("ascii"),"archivo.md",{term},set())
        print(len(bad),"muestras de riesgo bloqueadas y lista privada comprobada")

    def test_positive(self):
        g.inspect_text("SSO propio · Cliente de mensajería · "+g.SITE,"README.md",g.private_terms(),set())
        for u in g.ALLOWED-{g.SITE}:
            g.inspect_text(u,"docs.md",g.private_terms(),set())

    def test_contact(self):
        contact="info"+"@"+"xorvitan.com"
        for text in (contact,"Escribe a "+contact+".",contact+" · otro texto"):
            g.inspect_text(text,"README.md",set(),set())
        for name in ("SECURITY.md","references/README.md","docs.md"):
            with self.subTest(name=name),self.assertRaisesRegex(ValueError,"correo"):
                g.inspect_text(contact,name,set(),set())
        for other in ("otra"+contact,"otra."+contact,contact+".example",contact+"munidad",
                      "ventas"+"@"+"xorvitan.com",contact+" alguien"+"@"+"example.invalid"):
            with self.subTest(other=other),self.assertRaisesRegex(ValueError,"correo"):
                g.inspect_text(other,"README.md",set(),set())

    def test_internal(self):
        items={"SKILL.md","references/a.md"}
        self.assertEqual(g.local_target("references/a.md","../SKILL.md",items),"SKILL.md")
        for invalid in ("../../archivo.md","Q:"+"/archivo.md","//equipo/archivo","file"+"://"+"/Users"+"/alguien","%2e%2e/%2e%2e/a","../inexistente"):
            with self.assertRaises(ValueError):
                g.local_target("references/a.md",invalid,items)

    def test_optional_private_list(self):
        import tempfile, os
        from unittest.mock import patch
        with tempfile.TemporaryDirectory() as temp, patch.dict(os.environ,{},clear=False):
            os.environ.pop("SECURITY_STUDIO_DENYLIST",None)
            self.assertEqual(g.private_terms(),set())
            path=Path(temp)/"ejemplo.txt"
            os.environ["SECURITY_STUDIO_DENYLIST"]=str(path)
            with self.assertRaises(ValueError):g.private_terms()
            path.write_text("valor ficticio de prueba",encoding="utf-8")
            self.assertEqual(g.private_terms(),{b"valorficticiodeprueba"})
            with self.assertRaises(ValueError):
                g.inspect_text("Valor-Ficticio de Prueba","a.md",g.private_terms(),set())
            os.environ["SECURITY_STUDIO_DENYLIST"]=str(base/"VERSION")
            with self.assertRaises(ValueError):g.private_terms()

    def test_metadata(self):
        for name in g.PDF:
            original=(base/name).read_bytes()
            g.read_pdf(name,original)
            w=PdfWriter()
            for page in PdfReader(io.BytesIO(original)).pages:w.add_page(page)
            w.metadata={"/Author":"Usuario de prueba","/Title":"Documento"}
            data=io.BytesIO()
            w.write(data)
            with self.assertRaisesRegex(ValueError,"metadatos"):
                g.read_pdf(name,data.getvalue())
            with self.assertRaisesRegex(ValueError,"distinto"):
                g.read_pdf(name,original+b"\n")

    def test_zip_extra(self):
        data=io.BytesIO()
        with zipfile.ZipFile(data,"w") as z:
            z.writestr("security-studio/.env","prueba")
        with self.assertRaisesRegex(ValueError,"inventario"):
            g.audit(data.getvalue())

if __name__=="__main__":
    unittest.main()

