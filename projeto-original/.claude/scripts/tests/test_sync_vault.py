import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import sync_vault as sv

TEMPLATE = """---
type: decision
tags: [decision]
date: {{date}}
---
# {{title}}

## Contexto

## Relacionados
- [[_Decisions]]
"""


class SyncVaultTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.vault = Path(self.tmp.name) / "vault"
        for d in ("skills", "decisions", "projects", "docs", "templates"):
            (self.vault / d).mkdir(parents=True)
        (self.vault / "templates" / "decision.md").write_text(TEMPLATE, encoding="utf-8")
        (self.vault / "decisions" / "_Decisions.md").write_text(
            "# Decisões\n\n## Relacionados\n- [[00-Home]]\n", encoding="utf-8"
        )
        (self.vault / "skills" / "_Skills.md").write_text(
            "# Skills\n\n## Relacionados\n- [[00-Home]]\n", encoding="utf-8"
        )

    def tearDown(self):
        self.tmp.cleanup()

    def read(self, rel):
        return (self.vault / rel).read_text(encoding="utf-8")

    def test_slug_removes_forbidden_chars(self):
        self.assertEqual(sv.slug('Usar A/B: "teste"?'), "Usar A-B teste")

    def test_add_link_is_idempotent_and_inside_section(self):
        p = self.vault / "n.md"
        p.write_text("# N\n\n## Relacionados\n- [[A]]\n\n## Outra\ntexto\n", encoding="utf-8")
        self.assertTrue(sv.add_link(p, "B"))
        self.assertFalse(sv.add_link(p, "B"))
        text = p.read_text(encoding="utf-8")
        self.assertLess(text.index("[[B]]"), text.index("## Outra"))

    def test_add_link_creates_section(self):
        p = self.vault / "n.md"
        p.write_text("# N\n", encoding="utf-8")
        sv.add_link(p, "B")
        self.assertIn("## Relacionados\n- [[B]]", p.read_text(encoding="utf-8"))

    def test_create_note_links_both_ways(self):
        (self.vault / "projects" / "Jarvis.md").write_text("# Jarvis\n", encoding="utf-8")
        path = sv.create_note(
            self.vault, "decision", "Usar índice derivado",
            tags=["tokens"], links=["Jarvis"], body="Porque sim.", date="2026-01-02",
        )
        text = path.read_text(encoding="utf-8")
        self.assertEqual(path.parent.name, "decisions")
        self.assertIn("tags: [decision, tokens]", text)
        self.assertIn("date: 2026-01-02", text)
        self.assertIn("# Usar índice derivado\n\nPorque sim.", text)
        self.assertIn("[[Jarvis]]", text)
        self.assertIn("[[Usar índice derivado]]", self.read("projects/Jarvis.md"))
        self.assertIn("[[Usar índice derivado]]", self.read("decisions/_Decisions.md"))

    def test_create_note_refuses_overwrite(self):
        sv.create_note(self.vault, "decision", "X", date="2026-01-02")
        with self.assertRaises(FileExistsError):
            sv.create_note(self.vault, "decision", "X", date="2026-01-02")

    def test_sync_skills_creates_notes_once(self):
        index = self.vault.parent / "skills_index.json"
        index.write_text(json.dumps({"skills": [
            {"name": "doc-compressor", "triggers": ["resumir"], "description": "Resume docs."}
        ]}), encoding="utf-8")
        self.assertEqual(sv.sync_skills(index, self.vault), ["doc-compressor"])
        note = self.read("skills/doc-compressor.md")
        self.assertIn("type: skill", note)
        self.assertIn("Resume docs.", note)
        self.assertIn("[[_Skills]]", note)
        self.assertIn("[[doc-compressor]]", self.read("skills/_Skills.md"))
        (self.vault / "skills" / "doc-compressor.md").write_text("editado", encoding="utf-8")
        self.assertEqual(sv.sync_skills(index, self.vault), [])
        self.assertEqual(self.read("skills/doc-compressor.md"), "editado")


if __name__ == "__main__":
    unittest.main()
