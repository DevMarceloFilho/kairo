---
name: visual-canvas
description: Gera arquivos .canvas do Obsidian para fluxogramas, arquiteturas e mapas mentais.
triggers: /visual-canvas, canvas, fluxograma, diagrama, mapa mental, desenhar arquitetura, quadro visual
categoria: jarvis
---
# visual-canvas

Gera quadros nativos do Obsidian em `vault/canvas/`. Você escreve uma spec curta de nós e arestas; o script calcula posições e produz o JSON.

## Passos
1. Escolha o layout:
   - `flow` com `direction: "TB"` para fluxogramas e pipelines.
   - `flow` com `direction: "LR"` para arquiteturas em camadas.
   - `mindmap` para mapas mentais (o primeiro nó é o centro).
2. Escreva a spec e passe por stdin:
   ```bash
   python .claude/scripts/make_canvas.py - nome-do-quadro.canvas <<'EOF'
   {"layout": "flow", "direction": "TB",
    "nodes": [{"id": "a", "text": "**Início**", "color": "4"},
              {"id": "b", "text": "Validar entrada"},
              {"id": "c", "file": "decisions/Usar SQLite.md"}],
    "edges": [["a", "b"], ["b", "c", "ok"]]}
   EOF
   ```
   Um nome de arquivo sem pasta vai para `vault/canvas/`.
3. Diga ao usuário o caminho do arquivo. Não leia o `.canvas` gerado.

## Spec
- Nó de texto: `{"id", "text"}`. O texto aceita Markdown; mantenha em até 8 palavras.
- Nó de nota: `{"id", "file"}`, com caminho relativo ao vault. Liga o quadro ao grafo.
- `color`: `"1"` vermelho, `"2"` laranja, `"3"` amarelo, `"4"` verde, `"5"` ciano, `"6"` roxo, ou `"#rrggbb"`.
- `group`: nós com o mesmo rótulo ficam dentro de uma moldura. Funciona melhor quando os nós do grupo estão na mesma camada ou em camadas vizinhas.
- Aresta: `["de", "para"]` ou `["de", "para", "rótulo"]`.

## Regras
- Até 25 nós por quadro. Acima disso, divida em quadros e ligue-os com nós `file`.
- Use cor para significado (ex.: verde = entrada, vermelho = risco), não para enfeite.
- Só leia `canvas-spec.md` (nesta pasta) se precisar editar um `.canvas` existente à mão ou de um recurso que a spec não cobre.
