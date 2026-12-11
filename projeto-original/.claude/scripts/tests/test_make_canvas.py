import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import make_canvas as mc


def overlaps(a, b):
    return not (
        a["x"] + a["width"] <= b["x"] or b["x"] + b["width"] <= a["x"]
        or a["y"] + a["height"] <= b["y"] or b["y"] + b["height"] <= a["y"]
    )


class MakeCanvasTest(unittest.TestCase):
    def assert_valid(self, canvas):
        ids = [n["id"] for n in canvas["nodes"]]
        self.assertEqual(len(ids), len(set(ids)))
        for n in canvas["nodes"]:
            self.assertIn(n["type"], {"text", "file", "group"})
            for k in ("x", "y", "width", "height"):
                self.assertIsInstance(n[k], int)
        for e in canvas["edges"]:
            self.assertIn(e["fromNode"], ids)
            self.assertIn(e["toNode"], ids)
        json.loads(json.dumps(canvas))

    def test_flow_layers_follow_edges(self):
        canvas = mc.build_canvas({
            "nodes": [{"id": "a", "text": "A"}, {"id": "b", "text": "B"},
                      {"id": "c", "text": "C"}, {"id": "d", "text": "D"}],
            "edges": [["a", "b"], ["a", "c"], ["b", "d", "ok"], ["c", "d"]],
        })
        self.assert_valid(canvas)
        pos = {n["id"]: n for n in canvas["nodes"]}
        self.assertLess(pos["a"]["y"], pos["b"]["y"])
        self.assertEqual(pos["b"]["y"], pos["c"]["y"])
        self.assertLess(pos["b"]["y"], pos["d"]["y"])
        self.assertFalse(overlaps(pos["b"], pos["c"]))
        self.assertEqual(canvas["edges"][2]["label"], "ok")
        self.assertEqual(canvas["edges"][0]["fromSide"], "bottom")
        self.assertEqual(canvas["edges"][0]["toSide"], "top")

    def test_flow_lr_direction(self):
        canvas = mc.build_canvas({
            "direction": "LR",
            "nodes": [{"id": "a", "text": "A"}, {"id": "b", "text": "B"}],
            "edges": [["a", "b"]],
        })
        pos = {n["id"]: n for n in canvas["nodes"]}
        self.assertLess(pos["a"]["x"], pos["b"]["x"])
        self.assertEqual(canvas["edges"][0]["fromSide"], "right")

    def test_cycle_does_not_hang(self):
        canvas = mc.build_canvas({
            "nodes": [{"id": "a", "text": "A"}, {"id": "b", "text": "B"}],
            "edges": [["a", "b"], ["b", "a"]],
        })
        self.assert_valid(canvas)

    def test_mindmap_has_no_overlap(self):
        nodes = [{"id": "root", "text": "Centro"}] + [
            {"id": f"n{i}", "text": f"Ramo {i}"} for i in range(8)
        ]
        edges = [["root", f"n{i}"] for i in range(5)] + [["n0", "n5"], ["n0", "n6"], ["n1", "n7"]]
        canvas = mc.build_canvas({"layout": "mindmap", "nodes": nodes, "edges": edges})
        self.assert_valid(canvas)
        ns = canvas["nodes"]
        for i, a in enumerate(ns):
            for b in ns[i + 1:]:
                self.assertFalse(overlaps(a, b), f"{a['id']} x {b['id']}")

    def test_file_color_and_group(self):
        canvas = mc.build_canvas({
            "nodes": [{"id": "a", "text": "A", "color": "4", "group": "Núcleo"},
                      {"id": "b", "file": "skills/x.md", "group": "Núcleo"},
                      {"id": "c", "text": "C"}],
            "edges": [["a", "b"], ["b", "c"]],
        })
        self.assert_valid(canvas)
        by = {n["id"]: n for n in canvas["nodes"]}
        self.assertEqual(by["a"]["color"], "4")
        self.assertEqual(by["b"]["type"], "file")
        self.assertEqual(by["b"]["file"], "skills/x.md")
        group = next(n for n in canvas["nodes"] if n["type"] == "group")
        self.assertEqual(group["label"], "Núcleo")
        for m in (by["a"], by["b"]):
            self.assertLessEqual(group["x"], m["x"])
            self.assertGreaterEqual(group["x"] + group["width"], m["x"] + m["width"])
        self.assertEqual(canvas["nodes"][0]["type"], "group")

    def test_invalid_spec_raises(self):
        with self.assertRaises(ValueError):
            mc.build_canvas({"nodes": [{"id": "a", "text": "A"}], "edges": [["a", "zz"]]})
        with self.assertRaises(ValueError):
            mc.build_canvas({"nodes": [{"id": "a", "text": "A"}, {"id": "a", "text": "B"}]})

    def test_main_writes_canvas_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            spec = Path(tmp) / "s.json"
            out = Path(tmp) / "sub" / "o.canvas"
            spec.write_text(json.dumps({"nodes": [{"id": "a", "text": "A"}]}), encoding="utf-8")
            self.assertEqual(mc.main([str(spec), str(out)]), 0)
            self.assertEqual(len(json.loads(out.read_text(encoding="utf-8"))["nodes"]), 1)


if __name__ == "__main__":
    unittest.main()
