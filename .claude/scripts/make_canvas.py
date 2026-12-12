#!/usr/bin/env python3
"""Converte uma spec compacta em um arquivo .canvas do Obsidian (JSON Canvas).

Uso:
  python make_canvas.py spec.json saida.canvas
  python make_canvas.py - nome.canvas < spec.json   # spec por stdin

Se a saída for só um nome de arquivo, ele vai para <vault>/canvas/.

Spec:
  {"layout": "flow" | "mindmap",        (padrão: flow)
   "direction": "TB" | "LR",            (só flow; padrão: TB)
   "nodes": [{"id": "a", "text": "Texto **markdown**", "color": "1".."6" | "#hex",
              "group": "Rótulo do grupo"},
             {"id": "b", "file": "skills/nota.md"}],
   "edges": [["a", "b"], ["a", "c", "rótulo"]]}

O layout (posições, tamanhos, lados das setas) é calculado aqui.
"""
import json
import math
import sys
from pathlib import Path

W = 260          # largura de todo nó
GAP_RANK = 120   # distância entre camadas
GAP_SIDE = 60    # distância entre nós da mesma camada
PAD = 30         # margem interna dos grupos


def _height(node):
    if "file" in node:
        return 90
    lines = sum(max(1, math.ceil(len(line) / 28)) for line in node["text"].splitlines() or [""])
    return max(60, 36 + 24 * lines)


def _parse(spec):
    nodes, seen = [], set()
    for n in spec.get("nodes", []):
        if "id" not in n or ("text" not in n and "file" not in n):
            raise ValueError(f"nó precisa de id e de text ou file: {n}")
        if n["id"] in seen:
            raise ValueError(f"id duplicado: {n['id']}")
        seen.add(n["id"])
        nodes.append(n)
    if not nodes:
        raise ValueError("spec sem nós")
    edges = []
    for e in spec.get("edges", []):
        if isinstance(e, dict):
            e = [e.get("from"), e.get("to"), e.get("label")]
        a, b, label = (list(e) + [None])[:3]
        if a not in seen or b not in seen:
            raise ValueError(f"aresta aponta para nó inexistente: {a} -> {b}")
        edges.append((a, b, label))
    return nodes, edges


def _layers(ids, edges):
    """Camada = caminho mais longo a partir das raízes, ignorando arestas de retorno."""
    out = {i: [] for i in ids}
    for a, b, _ in edges:
        out[a].append(b)
    state, back = {}, set()

    def visit(u):
        state[u] = 1
        for v in out[u]:
            if state.get(v) == 1:
                back.add((u, v))
            elif v not in state:
                visit(v)
        state[u] = 2

    for i in ids:
        if i not in state:
            visit(i)
    layer = dict.fromkeys(ids, 0)
    for _ in ids:
        for a, b, _label in edges:
            if (a, b) not in back and a != b:
                layer[b] = max(layer[b], layer[a] + 1)
    return layer


def _layout_flow(nodes, edges, direction):
    layer = _layers([n["id"] for n in nodes], edges)
    horizontal = direction == "LR"
    pos, offset = {}, 0
    for rank in range(max(layer.values()) + 1):
        row = [n for n in nodes if layer[n["id"]] == rank]
        sizes = [_height(n) if horizontal else W for n in row]
        cursor = -(sum(sizes) + GAP_SIDE * (len(row) - 1)) / 2
        for n, size in zip(row, sizes):
            pos[n["id"]] = (offset, cursor) if horizontal else (cursor, offset)
            cursor += size + GAP_SIDE
        offset += (W if horizontal else max(_height(n) for n in row)) + GAP_RANK
    return pos, layer


def _layout_mindmap(nodes, edges):
    """Árvore horizontal: raiz no centro, metade dos ramos à direita, metade à esquerda."""
    ids = [n["id"] for n in nodes]
    adj = {i: [] for i in ids}
    for a, b, _ in edges:
        adj[a].append(b)
        adj[b].append(a)
    root = ids[0]
    children, seen, queue = {i: [] for i in ids}, {root}, [root]
    while queue:
        u = queue.pop(0)
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                children[u].append(v)
                queue.append(v)
    children[root] += [i for i in ids if i not in seen]  # soltos viram ramos da raiz

    heights = {n["id"]: _height(n) for n in nodes}
    slot = max(heights.values()) + 30
    pos = {root: (-W / 2, -heights[root] / 2)}
    branches = children[root]
    half = math.ceil(len(branches) / 2)
    for side, group in ((1, branches[:half]), (-1, branches[half:])):
        centers, counter = {}, [0]

        def place(u, depth):
            if children[u]:
                ys = [place(c, depth + 1) for c in children[u]]
                y = sum(ys) / len(ys)
            else:
                y = counter[0] * slot
                counter[0] += 1
            centers[u] = (side * depth * (W + 100), y)
            return y

        for b in group:
            place(b, 1)
        shift = (counter[0] - 1) * slot / 2
        for u, (cx, cy) in centers.items():
            pos[u] = (cx - W / 2, cy - shift - heights[u] / 2)
    return pos


def _sides(a, b):
    """Lados da seta escolhidos pela posição relativa dos centros."""
    dx = (b["x"] + b["width"] / 2) - (a["x"] + a["width"] / 2)
    dy = (b["y"] + b["height"] / 2) - (a["y"] + a["height"] / 2)
    if abs(dx) > abs(dy):
        return ("right", "left") if dx > 0 else ("left", "right")
    return ("bottom", "top") if dy > 0 else ("top", "bottom")


def build_canvas(spec):
    nodes, edges = _parse(spec)
    layout = spec.get("layout", "flow")
    direction = spec.get("direction", "TB")
    layer = None
    if layout == "mindmap":
        pos = _layout_mindmap(nodes, edges)
    elif layout == "flow":
        pos, layer = _layout_flow(nodes, edges, direction)
    else:
        raise ValueError(f"layout desconhecido: {layout}")

    out, groups = {}, {}
    for n in nodes:
        x, y = pos[n["id"]]
        item = {"id": n["id"], "type": "file" if "file" in n else "text",
                "x": round(x), "y": round(y), "width": W, "height": _height(n)}
        item["file" if "file" in n else "text"] = n.get("file", n.get("text"))
        if n.get("color"):
            item["color"] = str(n["color"])
        out[n["id"]] = item
        if n.get("group"):
            groups.setdefault(n["group"], []).append(item)

    group_nodes = []
    for i, (label, members) in enumerate(groups.items()):
        x0 = min(m["x"] for m in members) - PAD
        y0 = min(m["y"] for m in members) - PAD - 20
        x1 = max(m["x"] + m["width"] for m in members) + PAD
        y1 = max(m["y"] + m["height"] for m in members) + PAD
        group_nodes.append({"id": f"group-{i}", "type": "group", "label": label,
                            "x": x0, "y": y0, "width": x1 - x0, "height": y1 - y0})

    forward = ("right", "left") if direction == "LR" else ("bottom", "top")
    out_edges = []
    for i, (a, b, label) in enumerate(edges):
        if layer and layer[a] != layer[b]:
            sides = forward if layer[a] < layer[b] else forward[::-1]
        else:
            sides = _sides(out[a], out[b])
        edge = {"id": f"e{i}", "fromNode": a, "fromSide": sides[0], "toNode": b, "toSide": sides[1]}
        if label:
            edge["label"] = label
        out_edges.append(edge)
    return {"nodes": group_nodes + list(out.values()), "edges": out_edges}


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    source, target = argv
    raw = sys.stdin.read() if source == "-" else Path(source).read_text(encoding="utf-8")
    try:
        canvas = build_canvas(json.loads(raw))
    except ValueError as exc:
        print(f"ERRO {exc}", file=sys.stderr)
        return 1
    out = Path(target)
    if out.parent == Path("."):
        from sync_vault import resolve_vault
        out = resolve_vault() / "canvas" / out.name
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(canvas, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(canvas['nodes'])} nós, {len(canvas['edges'])} arestas -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
