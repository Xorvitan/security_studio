"""Contrato de publicación con datos sintéticos. No realiza conexiones."""
import os, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
import repositorio as repo

class RepoTests(unittest.TestCase):
    def test_artifacts_excluded(self):
        for path in ["release/ejemplo.zip",".env","tools/.env","tests/copia.pem","resultados/acta.pdf","tools/privado/datos.md"]:
            with self.subTest(path=path),self.assertRaises(ValueError):
                repo.check_file(path,b"contenido",set())

    def test_sensitive_content(self):
        for raw in [b"aviso"+b"@"+b"example.invalid",b"10."+b"0.0.5",
                    b"api_key"+b"="+b"ficticia",b"\x00",b"grupo secreto de prueba",b"https"+b"://example.invalid/usuario"]:
            with self.assertRaises(ValueError):
                repo.check_file("tools/guia.md",raw,{b"gruposecretodeprueba"})

    def test_reject_unsafe_workflow(self):
        source=(repo.PROJECT/".github/workflows/revision.yml").read_text(encoding="utf-8")
        repo.check_workflow(source)
        for previous,change in [("contents: read","contents: write"),("pull_request:","workflow_run:"),
            ("persist-credentials: false","persist-credentials: true"),("needs: comprobar","needs: otro"),
            ("actions/checkout@","actions/checkout@main #"),("--verify-tag","--latest")]:
            with self.subTest(previous=previous),self.assertRaises(ValueError):
                repo.check_workflow(source.replace(previous,change))

    def test_no_external_content(self):
        self.assertTrue(all(not key.startswith((".github/","tests/","tools/","release/")) for key in repo.usage_files()))
        self.assertTrue({"LICENSE","SECURITY.md","CONTRIBUTING.md","CODE_OF_CONDUCT.md"}<=repo.usage_files())

    def test_independent_inventory(self):
        with tempfile.TemporaryDirectory() as work:
            root=Path(work)
            for name in ("README.md","node_modules/demo/index.js",".venv/bin/python","release/test.zip"):
                dest=root/name
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_text("demo",encoding="utf-8")
            self.assertEqual(repo.inventory(root),{"README.md"})

if __name__=="__main__":
    unittest.main()
