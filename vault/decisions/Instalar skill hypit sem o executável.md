---
type: decision
tags: [decision, skill, video]
status: accepted
date: 2026-11-27
---
# Instalar skill hypit sem o executável

Copiada a pasta skills/hypit (commit e4abc8b) para ~/.claude/skills, sem npx skills; executável, contas e serviços pagos aguardam aprovação.

## Contexto
Pedido do usuário. Skill só de texto; sem hooks, MCP ou scripts de instalação.

## Alternativas
`npx skills add hypit-ai/hypit -g` (oficial): exige baixar e rodar instalador de terceiros.

## Consequências
Atualização manual. Descrição encurtada e `triggers` adicionados. Licença Apache-2.0 modificada: restringe SaaS multi-inquilino e revenda.

## Relacionados
- [[_Decisions]]
- [[Jarvis]]
- [[hypit]]
- [[hypit - uso]]
