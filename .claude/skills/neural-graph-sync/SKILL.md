---
name: neural-graph-sync
description: Registra projetos, decisões e skills no vault com wiki-links bidirecionais.
triggers: /neural-graph-sync, registrar decisão, registrar projeto, nova skill, atualizar grafo, rede neural, memória, obsidian
categoria: jarvis
---
# neural-graph-sync

Mantém o vault do Obsidian como memória de longo prazo. Cada projeto, decisão e skill vira um nó do Graph View, ligado nos dois sentidos.

## Quando registrar
| Evento | Tipo | Exemplo de título |
|---|---|---|
| Projeto novo ou marco concluído | `project` | `Loja Online` |
| Escolha de arquitetura, biblioteca ou trade-off | `decision` | `Usar SQLite em vez de Postgres` |
| Skill criada ou instalada | (automático) | ver "Skills" abaixo |

Não registre tarefas rotineiras, correções pequenas nem o que o git já guarda.

## Projeto ou decisão
```bash
python .claude/scripts/sync_vault.py note --type decision --title "Título curto e afirmativo" --tags tag1,tag2 --links "Nome do Projeto,Outra Nota" --body "Uma frase: o que foi decidido."
```
- `--links` recebe títulos exatos de notas existentes. O script cria o link de ida e o de volta, e liga a nota ao hub do tipo (`_Projects`, `_Decisions`).
- Toda decisão deve ter em `--links` o projeto a que pertence.
- Depois de criar, preencha com Edit as seções do template (Contexto, Alternativas, Consequências), em até 100 palavras no total.
- Para descobrir títulos existentes: Glob em `vault/projects/*.md` ou `vault/decisions/*.md`. Não leia as notas.

## Skills
Depois de criar ou alterar um `SKILL.md`:
```bash
python .claude/scripts/update_index.py
python .claude/scripts/sync_vault.py skills
```
O primeiro regenera `skills_index.json`; o segundo cria a nota-espelho em `vault/skills/` e a liga ao hub `_Skills`. Notas já existentes não são sobrescritas.

## Regras
- Tags em minúsculas, sem acento e sem espaço (`banco-de-dados`).
- Título é o nome do arquivo e o alvo do `[[wiki-link]]`: não use `/ \ : * ? " < > | # ^ [ ]`.
- Para ligar duas notas que já existem, acrescente `- [[Outra Nota]]` na seção `## Relacionados` de cada uma.
- Nunca grave segredos no vault.
