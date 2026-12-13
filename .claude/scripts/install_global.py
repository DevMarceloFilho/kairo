#!/usr/bin/env python3
"""Instala o Kairo em ~/.claude para valer em todos os projetos do Claude Code.

Uso:
  python .claude/scripts/install_global.py [--vault CAMINHO] [--no-claude-md]

O que faz (pode rodar de novo a qualquer momento para atualizar):
  1. Copia as skills do Kairo (as que têm `triggers`) para ~/.claude/skills/.
  2. Copia os scripts para ~/.claude/scripts/.
  3. Grava ~/.claude/kairo.json apontando para o vault (padrão: o deste projeto),
     para que todos os projetos escrevam na mesma rede neural.
  4. Copia o .claude/KAIRO.md do projeto para ~/.claude/KAIRO.md e acrescenta a linha
     `@KAIRO.md` em ~/.claude/CLAUDE.md (pule com --no-claude-md).
  5. Regenera ~/.claude/skills/skills_index.json.
"""
import argparse
import json
import shutil
import sys
from pathlib import Path

import update_index

SRC_CLAUDE = Path(__file__).resolve().parent.parent
IMPORT_LINE = "@KAIRO.md"


def install(home, vault, claude_md=True):
    dest = Path(home) / ".claude"
    (dest / "skills").mkdir(parents=True, exist_ok=True)
    (dest / "scripts").mkdir(parents=True, exist_ok=True)

    skills = []
    for skill_md in sorted((SRC_CLAUDE / "skills").glob("*/SKILL.md")):
        if "triggers" in update_index.parse_frontmatter(skill_md.read_text(encoding="utf-8")):
            shutil.copytree(skill_md.parent, dest / "skills" / skill_md.parent.name, dirs_exist_ok=True)
            skills.append(skill_md.parent.name)

    for script in (SRC_CLAUDE / "scripts").glob("*.py"):
        shutil.copy2(script, dest / "scripts" / script.name)

    (dest / "kairo.json").write_text(
        json.dumps({"vault": str(Path(vault).resolve())}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # migração: o assistente se chamava Jarvis; remove a skill e a persona antigas
    shutil.rmtree(dest / "skills" / "jarvis", ignore_errors=True)
    for antigo in ("JARVIS.md", "jarvis.json"):
        (dest / antigo).unlink(missing_ok=True)

    if claude_md:
        shutil.copy2(SRC_CLAUDE / "KAIRO.md", dest / "KAIRO.md")
        target = dest / "CLAUDE.md"
        text = target.read_text(encoding="utf-8") if target.exists() else ""
        text = "\n".join(l for l in text.splitlines() if l.strip() != "@JARVIS.md")
        if IMPORT_LINE not in text.splitlines():
            target.write_text(text.rstrip("\n") + ("\n\n" if text.strip() else "") + IMPORT_LINE + "\n",
                              encoding="utf-8")

    update_index.main(["--skills-dir", str(dest / "skills")])
    return skills


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--home", default=str(Path.home()), help="pasta do usuário (para testes)")
    parser.add_argument("--vault", default=str(SRC_CLAUDE.parent / "vault"))
    parser.add_argument("--no-claude-md", action="store_true")
    args = parser.parse_args(argv)
    if (Path(args.home) / ".claude").resolve() == SRC_CLAUDE:
        print("ERRO rode a partir do projeto Kairo, não da cópia instalada", file=sys.stderr)
        return 1
    skills = install(args.home, args.vault, claude_md=not args.no_claude_md)
    print(f"Kairo instalado em {Path(args.home) / '.claude'}")
    print(f"skills: {', '.join(skills)}")
    print(f"vault:  {Path(args.vault).resolve()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
