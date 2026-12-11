---
type: doc
tags: [doc, godot, godotprompter, plugin]
date: 2026-11-13
---
# GodotPrompter - uso

Plugin com 59 skills e 9 agentes de Godot 4.x; skills se chamam godot-prompter:<nome> e carregam por tarefa.

## Essencial
- Hook `SessionStart` injeta o cartão de roteamento se achar `project.godot` (até 4 pastas acima, 3 abaixo). Sem rede.
- Subagentes não recebem o hook: precisam da seção `## GodotPrompter` no CLAUDE.md do projeto.
- "teach me as we go" liga o modo mentor; "just give me the code" desliga (estado em `~/.godot-prompter/state/`).

## Exemplo
```bash
claude plugins marketplace add jame581/skillsmith
claude plugins install godot-prompter@skillsmith
```
Desligar uma skill: `"permissions": {"deny": ["Skill(godot-prompter:save-load)"]}` em `.claude/settings.json`.

## Armadilhas
- Escopo de usuário: ~6,6k tokens fixos em toda sessão.
- No app desktop o `claude` não está no PATH: usar o `claude.exe` em `%LOCALAPPDATA%\Claude-Data\...\claude-code\<versão>\`.

## Fonte
https://github.com/jame581/GodotPrompter (README: Quick Start, Using fewer skills, How It Works)

## Relacionados
- [[_Docs]]
- [[Usar GodotPrompter para skills de Godot]]
- [[Heptalon]]
