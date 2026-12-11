import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import install_global as ig


class InstallGlobalTest(unittest.TestCase):
    def test_install_is_idempotent_and_keeps_existing_claude_md(self):
        with tempfile.TemporaryDirectory() as home:
            dest = Path(home) / ".claude"
            dest.mkdir()
            (dest / "CLAUDE.md").write_text("## Minhas regras\nregra\n", encoding="utf-8")
            vault = Path(home) / "meu-vault"

            ig.install(home, vault)
            skills = ig.install(home, vault)

            self.assertIn("doc-compressor", skills)
            self.assertTrue((dest / "skills" / "visual-canvas" / "canvas-spec.md").exists())
            self.assertTrue((dest / "scripts" / "make_canvas.py").exists())
            self.assertTrue((dest / "JARVIS.md").exists())
            config = json.loads((dest / "jarvis.json").read_text(encoding="utf-8"))
            self.assertEqual(Path(config["vault"]), vault.resolve())
            text = (dest / "CLAUDE.md").read_text(encoding="utf-8")
            self.assertTrue(text.startswith("## Minhas regras\nregra\n"))
            self.assertEqual(text.count("@JARVIS.md"), 1)
            index = json.loads((dest / "skills" / "skills_index.json").read_text(encoding="utf-8"))
            self.assertIn("skill-hunter", [s["name"] for s in index["skills"]])

    def test_no_claude_md_option(self):
        with tempfile.TemporaryDirectory() as home:
            ig.install(home, Path(home) / "v", claude_md=False)
            self.assertFalse((Path(home) / ".claude" / "CLAUDE.md").exists())
            self.assertFalse((Path(home) / ".claude" / "JARVIS.md").exists())


if __name__ == "__main__":
    unittest.main()
