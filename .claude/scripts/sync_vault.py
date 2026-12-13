#!/usr/bin/env python3
"""Mantém a "rede neural" do vault do Obsidian sem gastar tokens do modelo.

Uso:
  python sync_vault.py skills
      Cria uma nota em vault/skills/ para cada skill do skills_index.json.
  python sync_vault.py note --type decision --title "Título" \
      [--tags a,b] [--links "Nota A,Nota B"] [--body "texto"]
      Cria a nota a partir de vault/templates/<type>.md e liga nos dois sentidos:
      a nota aponta para o hub e para cada --links, e cada um aponta de volta.

Tipos: project, decision, doc. O vault é resolvido nesta ordem: --vault,
variável KAIRO_VAULT, .claude/kairo.json ({"vault": "..."}), ./vault.
"""
import argparse
import datetime
import json
import os
import re
import sys
from pathlib import Path

CLAUDE_DIR = Path(__file__).resolve().parent.parent
SECTION = "## Relacionados"
# tipo -> (pasta, hub, template)
TYPES = {
    "project": ("projects", "_Projects", "project"),
    "decision": ("decisions", "_Decisions", "decision"),
    "doc": ("docs", "_Docs", "atomic-note"),
}


def resolve_vault(arg=None):
    if arg:
        return Path(arg)
    for var in ("KAIRO_VAULT", "JARVIS_VAULT"):  # JARVIS_VAULT: nome antigo
        if os.environ.get(var):
            return Path(os.environ[var])
    config = CLAUDE_DIR / "kairo.json"
    if config.exists():
        vault = json.loads(config.read_text(encoding="utf-8")).get("vault")
        if vault:
            return Path(vault)
    return CLAUDE_DIR.parent / "vault"


def slug(title):
    """Título -> nome de arquivo válido no Windows e em wiki-links."""
    name = re.sub(r"[\\/]", "-", title)
    name = re.sub(r'[:*?"<>|#^\[\]]', "", name)
    return re.sub(r"\s+", " ", name).strip()


def find_note(vault, name):
    return next((p for p in Path(vault).rglob(f"{name}.md") if not {".obsidian", "templates"} & set(p.parts)), None)


def add_link(path, target):
    """Acrescenta `- [[target]]` na seção Relacionados. Retorna False se já existia."""
    text = path.read_text(encoding="utf-8")
    if f"[[{target}]]" in text or f"[[{target}|" in text:
        return False
    lines = text.splitlines()
    if SECTION not in lines:
        lines += ["", SECTION]
    start = lines.index(SECTION)
    end = next((i for i in range(start + 1, len(lines)) if lines[i].startswith("## ")), len(lines))
    while end > start + 1 and not lines[end - 1].strip():
        end -= 1
    lines.insert(end, f"- [[{target}]]")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return True


def create_note(vault, note_type, title, tags=(), links=(), body="", date=None):
    vault = Path(vault)
    folder, hub, template = TYPES[note_type]
    name = slug(title)
    path = vault / folder / f"{name}.md"
    if path.exists():
        raise FileExistsError(f"nota já existe: {path}")
    date = date or datetime.date.today().isoformat()
    text = (vault / "templates" / f"{template}.md").read_text(encoding="utf-8")
    text = text.replace("{{title}}", title).replace("{{date}}", date)
    if tags:
        text = re.sub(
            r"^tags: \[(.*?)\]",
            lambda m: f"tags: [{', '.join([m.group(1)] + list(tags))}]",
            text, count=1, flags=re.M,
        )
    if body:
        text = re.sub(r"^(# .*)$", lambda m: f"{m.group(1)}\n\n{body.strip()}", text, count=1, flags=re.M)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")

    for target in [hub] + [slug(link) for link in links]:
        add_link(path, target)
        other = find_note(vault, target)
        if other:
            add_link(other, name)
        else:
            print(f"aviso: [[{target}]] ainda não existe (link pendente)", file=sys.stderr)
    return path


def sync_skills(index_path, vault):
    """Cria notas-espelho para skills novas. Nunca sobrescreve nota existente."""
    vault = Path(vault)
    index = json.loads(Path(index_path).read_text(encoding="utf-8"))
    created = []
    for skill in index["skills"]:
        path = vault / "skills" / f"{skill['name']}.md"
        if path.exists():
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(
            "---\n"
            "type: skill\n"
            "tags: [skill]\n"
            f"triggers: [{', '.join(skill['triggers'])}]\n"
            f"date: {datetime.date.today().isoformat()}\n"
            "---\n"
            f"# {skill['name']}\n\n"
            f"{skill['description']}\n\n"
            f"Comando: `/{skill['name']}`\n\n"
            f"{SECTION}\n- [[_Skills]]\n",
            encoding="utf-8",
        )
        hub = vault / "skills" / "_Skills.md"
        if hub.exists():
            add_link(hub, skill["name"])
        created.append(skill["name"])
    return created


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--vault")
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_skills = sub.add_parser("skills")
    p_skills.add_argument("--index", default=str(CLAUDE_DIR / "skills" / "skills_index.json"))
    p_note = sub.add_parser("note")
    p_note.add_argument("--type", required=True, choices=sorted(TYPES))
    p_note.add_argument("--title", required=True)
    p_note.add_argument("--tags", default="")
    p_note.add_argument("--links", default="")
    p_note.add_argument("--body", default="")
    args = parser.parse_args(argv)

    vault = resolve_vault(args.vault)
    if not vault.is_dir():
        print(f"ERRO vault não encontrado: {vault}", file=sys.stderr)
        return 1
    split = lambda s: [x.strip() for x in s.split(",") if x.strip()]
    if args.cmd == "skills":
        created = sync_skills(args.index, vault)
        print(f"{len(created)} notas de skill criadas: {', '.join(created) or '-'}")
    else:
        try:
            path = create_note(vault, args.type, args.title, split(args.tags), split(args.links), args.body)
        except FileExistsError as exc:
            print(f"ERRO {exc}", file=sys.stderr)
            return 1
        print(f"criada: {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
