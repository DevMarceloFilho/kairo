---
type: decision
tags: [decision, godot, skills, plugin]
status: accepted
date: 2026-11-13
---
# Usar GodotPrompter para skills de Godot

Instalado o plugin godot-prompter@skillsmith (59 skills de Godot 4.x) em vez de um modelo de estúdio genérico.

## Contexto
O usuário queria skills de jogos acionadas sempre no Heptalon; o JARVIS só usava as skills genéricas instaladas.

## Alternativas
- Claude Code Game Studios: recusado, focado em navegador e exige adotar a estrutura inteira.
- godot-mcp (Coding-Solo): redundante com a CLI do Godot já usada.
- gd-agentic-skills: 99 skills, pesado.

## Consequências
Escopo de usuário: ~6,6k tokens fixos em toda sessão. O hook só ativa onde há `project.godot`. A seção
"GodotPrompter" do CLAUDE.md do Heptalon manda usar as skills em sistemas novos; o código do projeto prevalece.

## Relacionados
- [[_Decisions]]
- [[Heptalon]]
- [[GodotPrompter - uso]]
