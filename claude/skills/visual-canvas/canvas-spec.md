# Formato JSON Canvas (referência)

Leia só para editar um `.canvas` à mão. Especificação: https://jsoncanvas.org/spec/1.0/

Arquivo: `{"nodes": [...], "edges": [...]}`. A ordem em `nodes` é a ordem de empilhamento (primeiro = fundo), então grupos vêm antes.

## Nós
Campos comuns: `id` (string única), `type`, `x`, `y`, `width`, `height` (inteiros, em pixels; `x`/`y` é o canto superior esquerdo), `color` (opcional).

| `type` | Campos próprios |
|---|---|
| `text` | `text` (Markdown) |
| `file` | `file` (caminho relativo ao vault), `subpath` opcional (`#Título`) |
| `link` | `url` |
| `group` | `label` opcional, `background` e `backgroundStyle` (`cover`, `ratio`, `repeat`) opcionais |

## Arestas
| Campo | Valor |
|---|---|
| `id` | string única |
| `fromNode`, `toNode` | ids de nós |
| `fromSide`, `toSide` | `top`, `right`, `bottom`, `left` (opcionais) |
| `fromEnd`, `toEnd` | `none` ou `arrow` (padrão: `none` na origem, `arrow` no destino) |
| `color`, `label` | opcionais |

## Cores
`"1"` vermelho, `"2"` laranja, `"3"` amarelo, `"4"` verde, `"5"` ciano, `"6"` roxo, ou hexadecimal `"#rrggbb"`.
