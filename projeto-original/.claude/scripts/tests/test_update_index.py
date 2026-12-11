import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import update_index as ui


def make_skill(root, name, description, triggers=None):
    d = root / name
    d.mkdir(parents=True)
    fm = [f"name: {name}", f"description: {description}"]
    if triggers is not None:
        fm.append(f"triggers: {triggers}")
    d.joinpath("SKILL.md").write_text(
        "---\n" + "\n".join(fm) + "\n---\n# corpo\nmuito texto aqui\n", encoding="utf-8"
    )


class UpdateIndexTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.skills = Path(self.tmp.name) / "skills"
        self.skills.mkdir()

    def tearDown(self):
        self.tmp.cleanup()

    def test_parse_frontmatter(self):
        fm = ui.parse_frontmatter('---\nname: x\ndescription: "a: b"\n---\ncorpo')
        self.assertEqual(fm, {"name": "x", "description": "a: b"})
        self.assertEqual(ui.parse_frontmatter("sem frontmatter"), {})

    def test_builds_compact_index_sorted(self):
        make_skill(self.skills, "zeta", "Faz zeta.", "z, /zeta")
        make_skill(self.skills, "alfa", "Faz alfa.", "a")
        index, errors = ui.build_index(self.skills)
        self.assertEqual(errors, [])
        self.assertEqual([s["name"] for s in index["skills"]], ["alfa", "zeta"])
        self.assertEqual(index["skills"][1]["triggers"], ["z", "/zeta"])
        self.assertEqual(set(index["skills"][0]), {"name", "triggers", "description"})

    def test_rejects_long_description_on_managed_skill(self):
        make_skill(self.skills, "longa", " ".join(["p"] * 16), "x")
        _, errors = ui.build_index(self.skills)
        self.assertEqual(len(errors), 1)
        self.assertIn("longa", errors[0])

    def test_truncates_foreign_skill_without_triggers(self):
        make_skill(self.skills, "externa", " ".join(["p"] * 40))
        index, errors = ui.build_index(self.skills)
        self.assertEqual(errors, [])
        entry = index["skills"][0]
        self.assertEqual(entry["triggers"], [])
        self.assertLessEqual(len(entry["description"].split()), 15)

    def test_main_writes_file_and_fails_on_error(self):
        make_skill(self.skills, "ok", "Curta.", "x")
        self.assertEqual(ui.main(["--skills-dir", str(self.skills)]), 0)
        data = json.loads((self.skills / "skills_index.json").read_text(encoding="utf-8"))
        self.assertEqual(data["skills"][0]["name"], "ok")
        make_skill(self.skills, "ruim", " ".join(["p"] * 20), "x")
        self.assertEqual(ui.main(["--skills-dir", str(self.skills)]), 1)

    def test_check_detects_stale_index(self):
        make_skill(self.skills, "ok", "Curta.", "x")
        self.assertEqual(ui.main(["--skills-dir", str(self.skills), "--check"]), 1)
        ui.main(["--skills-dir", str(self.skills)])
        self.assertEqual(ui.main(["--skills-dir", str(self.skills), "--check"]), 0)


if __name__ == "__main__":
    unittest.main()
