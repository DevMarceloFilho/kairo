---
name: doc-compressor
description: Resume documentações longas em notas atômicas curtas no vault.
triggers: /doc-compressor, resumir doc, comprimir documentação, documentação longa, ler docs, nota atômica
categoria: jarvis
---
# doc-compressor

Transforma uma documentação longa (URL, arquivo ou texto colado) em notas atômicas em `vault/docs/`. O original é lido uma vez; depois disso, consulta-se a nota.

## Passos
1. **Verifique se já existe.** Grep em `vault/docs/` pelo nome da ferramenta. Se existir e cobrir a necessidade, use a nota e pare.
2. **Leia só o necessário.** Comece pelo sumário ou índice da fonte e abra apenas as seções ligadas à tarefa atual. Não leia changelogs, guias de contribuição nem exemplos repetidos.
3. **Separe em átomos.** Uma nota por conceito reutilizável (ex.: "Playwright - seletores", "Playwright - esperas"). Se o material couber em 150 palavras, uma nota só.
4. **Grave cada nota** com o script (não escreva o arquivo à mão):
   ```bash
   python .claude/scripts/sync_vault.py note --type doc --title "Ferramenta - conceito" --tags ferramenta --links "Projeto ou nota relacionada" --body "Resumo em uma frase."
   ```
5. **Preencha as seções** da nota criada com Edit.

## Regras de cada nota
- No máximo 150 palavras no corpo.
- Só o que não é óbvio: assinaturas, flags, limites, armadilhas, um exemplo mínimo.
- Comandos e nomes de API literais, em bloco de código. Nada de parafrasear sintaxe.
- Campo `Fonte` com a URL ou caminho e a seção, para reabrir o original se preciso.
- Sem introdução, sem histórico, sem marketing.

## Ao terminar
Responda com a lista das notas criadas (uma linha cada) e nada mais.
