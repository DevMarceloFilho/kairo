#!/usr/bin/env python3
"""Gera .claude/skills/skills_index.json a partir do frontmatter dos SKILL.md.

Uso:
  python update_index.py            # regenera o índice
  python update_index.py --check    # sai com 1 se o índice estiver desatualizado
  python update_index.py --hook     # modo hook: lê o evento em stdin, só age em SKILL.md

Skills gerenciadas pelo Jarvis (com campo `triggers`) são rejeitadas se a
descrição passar de 15 palavras. Skills de terceiros (sem `triggers`) entram
no índice com a descrição cortada em 15 palavras.
"""
import argparse
import json
import sys
from pathlib import Path

MAX_WORDS = 15
ORDEM = {"site": 0, "processo": 1, "video": 2, "jarvis": 3}
CLAUDE_DIR = Path(__file__).resolve().parent.parent


def parse_frontmatter(text):
    """Lê pares `chave: valor` de uma linha entre os marcadores `---`."""
    lines = text.lstrip("﻿").splitlines()
    if not lines or lines[0].strip() != "---":
        return {}
    fm = {}
    for line in lines[1:]:
        if line.strip() == "---":
            return fm
        key, sep, value = line.partition(":")
        if sep and key.strip() and not key.startswith((" ", "\t", "#")):
            fm[key.strip()] = value.strip().strip("\"'")
    return {}


def build_index(skills_dir):
    skills, errors = [], []
    for skill_md in sorted(Path(skills_dir).glob("*/SKILL.md")):
        fm = parse_frontmatter(skill_md.read_text(encoding="utf-8"))
        name = fm.get("name") or skill_md.parent.name
        words = fm.get("description", "").split()
        managed = "triggers" in fm
        if not words:
            errors.append(f"{name}: sem descrição no frontmatter")
            continue
        if len(words) > MAX_WORDS:
            if managed:
                errors.append(f"{name}: descrição com {len(words)} palavras (máximo {MAX_WORDS})")
                continue
            words = words[:MAX_WORDS - 1] + ["…"]
        triggers = [t.strip() for t in fm.get("triggers", "").strip("[]").split(",") if t.strip()]
        skills.append({"name": name, "categoria": fm.get("categoria", "outros"), "triggers": triggers, "description": " ".join(words)})
    skills.sort(key=lambda s: (ORDEM.get(s["categoria"], 9), s["name"]))
    return {"skills": skills}, errors


def render(index):
    rows = ",\n".join("  " + json.dumps(s, ensure_ascii=False) for s in index["skills"])
    return '{"skills": [\n' + rows + "\n]}\n" if rows else '{"skills": []}\n'


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--skills-dir", default=str(CLAUDE_DIR / "skills"))
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--hook", action="store_true")
    args = parser.parse_args(argv)

    if args.hook:
        try:
            event = json.load(sys.stdin)
        except ValueError:
            return 0
        path = str(event.get("tool_input", {}).get("file_path", ""))
        if not path.replace("\\", "/").endswith("/SKILL.md"):
            return 0

    skills_dir = Path(args.skills_dir)
    index, errors = build_index(skills_dir)
    for err in errors:
        print(f"ERRO {err}", file=sys.stderr)
    out = skills_dir / "skills_index.json"
    content = render(index)

    if args.check:
        stale = not out.exists() or out.read_text(encoding="utf-8") != content
        if stale:
            print("skills_index.json desatualizado", file=sys.stderr)
        return 1 if (stale or errors) else 0

    out.write_text(content, encoding="utf-8")
    print(f"{len(index['skills'])} skills indexadas em {out}")
    if args.hook and not errors:
        import sync_vault
        vault = sync_vault.resolve_vault()
        if vault.is_dir():
            sync_vault.sync_skills(out, vault)
    if errors:
        return 2 if args.hook else 1  # 2 = o hook devolve o erro ao modelo
    return 0


if __name__ == "__main__":
    sys.exit(main())
