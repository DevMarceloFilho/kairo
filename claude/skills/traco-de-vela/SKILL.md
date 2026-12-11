---
name: traco-de-vela
description: Terror narrado em desenho 2D à luz de vela, motor próprio, sem custo.
triggers: [traço de vela, traco de vela, estilo vela, estilo do apagão, desenho 2d de terror, historia narrada 2d]
---

# Traço de Vela

> **Áudio (pedido do usuário, 2026-11-28): nos vídeos narrados, só a narração.** Nada de efeitos, ambiente ou trilha, a não ser que ele peça. Junte o vídeo direto com a voz (loudnorm -14 LUFS).

Estilo aprovado pelo usuário em 2026-11-27 ("Adorei, salve esse estilo"). Desenho 2D com traço grosso de tinta,
cores chapadas com sombra, noite azul quase preta e uma única fonte quente (vela ou lanterna).
Tudo desenhado por código (canvas 2D), sem imagens geradas e sem custo.

Referências visuais: `referencias/personagens.jpg`, `referencias/cenas.jpg`, `referencias/teste-abertura.mp4`.
Antes de desenhar, veja `personagens.jpg` e `cenas.jpg`. Leia também `~/.claude/animacao-qualidade.md`.

## O que define o estilo (manter)

| Item | Regra |
|---|---|
| Traço | tinta `#17121e`; contorno 5 a 8 px em 1920x1080; pontas e cantos redondos |
| Personagens | cabeça grande, olhos grandes com íris, brilho e pálpebra; sobrancelha expressiva; pele, cabelo e roupa coloridos, com uma cor dominante por personagem |
| Textura | estampa ou canelado dentro da roupa (`inside()` recorta, nunca vaza); grão e vinheta em todo quadro |
| Noite | ambiente `#2a3154`–`#333c66`; luz multiplicada por `lighting()`; vela `#ffd095`; luar `#6c86e0` |
| Lembrança | cena quente e clara (parede `#e9d2a8`, ambiente `#c9ad92`), entrando por um clarão creme |
| Câmera | planos de 2 a 5 s, sempre com aproximação lenta; corte para detalhe nos momentos-chave |
| Vida | chuva, chama tremendo, respiração, piscadas, olhar que se mexe, balanço leve de cabeça |
| Ameaça | nunca aparece inteira: silhueta preta com fio de luz fria, sombra de pés, ondas, letreiro "TOC" |
| Legenda | Poppins Bold 56 px, caixa normal, branca `#fffaf0`, contorno escuro, 1 a 2 trechos em âmbar `#ffc455` |
| Som | chuva, cama grave, efeitos no segundo exato, caixinha de música nas lembranças; voz do usuário por cima |

Formato: 1920x1080, 30 fps. Cada quadro é função pura do tempo (nada de estado acumulado, nada de `Math.random`).

## Criar um vídeo novo

1. **Roteiro** aprovado primeiro. Peça ao usuário o áudio e o SRT (não use voz provisória sem ele pedir).
2. **Projeto:** copie o motor. Nunca edite o da skill ao fazer um vídeo.
   `cp -r ~/.claude/skills/traco-de-vela/engine ~/shorts/<nome>/motor`
3. **Legendas e tempos:** `python srt.py narracao.srt palavra,outra` gera `web/caps.js` (as palavras listadas saem em âmbar).
4. **Personagens novos** em `web/chars.js`, no mesmo molde de `girl`/`mom`: partes de frente desenhadas de um lado e
   espelhadas (`both`), membros com `limb()`, mãos com `hand()`. Personagens do exemplo (menina, mãe, silhueta)
   só voltam se a história for a mesma.
5. **Revisar o elenco:** `node render.cjs sheet out/personagens.jpg` e mandar o print ao usuário.
6. **Cenas** em `web/shots.js`: uma função por cena + lista `SHOTS = [[inicio, funcao], ...]` e `DURATION`.
   Prontos em `web/kit.js`: `cam, reset, fillAll, vgrad, camX, camY, wall, door, chain, table, rainWindow, bubble, caption`.
   Em `web/draw.js`: `shape, ellipse, rect, stroke, inside, blob, limb, glow, flame, candle, lighting, rain, finish`.
   O `shots.js` que vem no motor é o **exemplo aprovado**; use de modelo e reescreva.
7. **Quadros:** `node render.cjs stills 1.5,4,8 out/s1` e olhar cada cena antes do vídeo.
8. **Som:** adapte os tempos no fim de `som.py` (`python som.py` grava `out/som.wav`). Python com numpy:
   `~/shorts/stick3d/.venv/Scripts/python`.
9. **Vídeo:** `node render.cjs video out/video.mp4`, depois juntar o áudio com ffmpeg
   (sem voz: `loudnorm=I=-20`; com voz: voz intacta, trilha por baixo, final em -14 LUFS).

## Portões antes de entregar
- Nada atravessa nada: mãos, braços, móveis, balões, letreiros. Confira em close e em **quadros seguidos**.
- Quem está atrás de móvel precisa ser recortado ou coberto até o chão (mão aparecendo sob a mesa já aconteceu).
- Balões e letreiros não encostam em cabeça nem uns nos outros, nem saem da tela com o zoom.
- Aparecer ou sumir: não use `globalAlpha` em formas sobrepostas (mostra as bolinhas); mude a cor.
- Sem piscar a tela inteira repetidamente (incomoda os olhos).
- Braço levantado: cotovelo pouco fechado, senão a dobra faz uma quina.
- Mandar prints ao usuário e dizer o que foi medido, o que só foi olhado e o que não foi verificado.

## Limites conhecidos
- Personagens são de frente (v2 já anda de frente e vira a cabeça); ainda não há perfil nem costas. A mãe ainda não tem o rig v2.
- Não existe teste automático de atravessamento neste motor: a revisão é visual.
- O exemplo não tem cartão de regras.

## v2: movimento e som (2026-11-28, pedido do usuário: "melhorar movimento e som")
Motor em `engine-v2/` (o `engine/` antigo fica como estava). Exemplo: `web/lab.js`, vídeo `referencias/teste-movimento-v2.mp4`.
- `web/rig.js`: `girl2` com braço por IK (comprimento fixo, a mão vai ao alvo e nunca estica), pés plantados
  (`gait.js`), peso de um pé para o outro, cabeça atrasando quando o corpo anda, cabelo balançando, virada de cabeça
  (`turn` -1..1: o rosto desliza e uma orelha some), boca falando (`speak`). Poses por quadros-chave: `track(keys, t)`
  com `'back'` (passa do ponto) e `'out'`. `toBody()` converte um objeto da cena (corrente, maçaneta) em alvo da mão.
- Teste dos pés: `PAGE=lab node render.cjs check` mede o deslize do pé apoiado e a menor distância entre os pés
  (tem de ser maior que a largura do sapato; antes, os pés cruzavam). Medido: deslize 0,4 px, distância 61 px > 53 px.
- Caminhada de frente: passo curto e base larga, senão as pernas cruzam.
- **Som gravado, não sintetizado** (o usuário achou o sintetizado ruim): biblioteca Sonniss GDC 2024 (gratuita, uso
  comercial e YouTube sem crédito; proibido treinar IA). `remote_zip.py list` lê o índice dos 9 zips pela rede
  (`indice.tsv`, 636 sons) e `remote_zip.py get lista.txt` baixa **só** os sons escolhidos (153 MB em vez de 23,5 GB)
  para `~/sfx/sonniss/sons`. `som_v2.py passos.json saida.wav`: chuva abafada, drone, relógio, batidas recortadas do
  pico exato com corredor, passos no quadro em que o pé pousa (`PAGE=lab node render.cjs steps`), pano da roupa,
  corrente, rangido, riser antes do susto, respiração. Sem canto de passarinho (o usuário não gosta).

## Mãos e pegada (pedido do usuário, 2026-11-28: "melhore a mão dos personagens, a pegada")
**Atualizado em 2026-11-28 (O Destino de Kael):**
- Mãos são **bolinha sutil, como os pés** (`HAND_STYLE = 'ball'`, padrão em `chars.js`; `setHandStyle('full')` volta aos dedos). O objeto segurado é desenhado antes, a bolinha por cima.
- Cotovelo: `rig.js` escolhe a solução de IK com o cotovelo para baixo e para fora. Nunca forçar o lado da dobra (o braço ficava arqueado para cima, "virado ao contrário").
- Espada/cabo: `hrPose: 'hilt'` + `hrAbs: ângulo` (a mão gira junto, a espada fica reta na mão). Parado: `hr: [125, 250]`, `hrAbs: 0.6` (braço solto ao lado, espada na diagonal para fora). Erguida: mão acima da cabeça, `hrAbs: 0`. Espada nunca na frente do rosto.

`hand(g, x, y, ang, s, pele, espelho, pose, obj)` em `engine-v2/web/chars.js`, poses `open | relaxed | fist | point | wave | grip`.
Em `grip`, `obj(g)` desenha o objeto no sistema da mão: o cabo passa pelo punho na horizontal em y -30, **entre a palma e
os dedos dobrados**; o polegar cruza por cima. No rig: `P.hrPose = 'grip'` e `o.hrObj = (g) => ...` (o mesmo para `hl`).
Folha de teste: `PAGE=maos node render.cjs stills 0.5 pasta` → `referencias/maos.jpg`. Mandar close das mãos na revisão.
Cuidado: em `point` o dedo levantado é o **indicador, do lado do polegar** (do outro lado vira gesto ofensivo; já aconteceu).

## Dependências (já no PC)
Node, ffmpeg, Playwright em `~/.claude/plugins/cache/claude-animation-skills/animation-skills/1.1.0/kit/node_modules`
(caminho fixo no topo de `render.cjs`), fonte em `engine/fonts/`.

## Originalidade
O estilo e os personagens são próprios. Ao adaptar um vídeo de referência, aproveite só a técnica de formato:
nada de copiar enredo, falas, desenhos, quadros ou áudio.

## Luz e profundidade (upgrade 2026-11-28, episódio tcheco do Tomášek)
Referência completa: `~/shorts/tomasek/motor/web/tomasek.js` (cenário de rua) e `draw.js`.
- `finish(g, t, { bloom: 0.5, grade: '#3a5ab8' })`: bloom (partes claras desfocadas somadas em screen) e cor da cena em soft-light. Noite = azul `#3a5ab8`, padaria/dia = `#ff9a50`.
- **Fontes de luz desenhadas no cenário**: poste com luminária, `glow` e cone de luz em 'lighter' com a chuva acesa dentro do cone; letreiro neon com `shadowBlur` e falha (flicker por `noise`). O cenário empurra suas luzes para `EXTRA`, que o `lighting()` da cena soma sozinho.
- **Chão molhado**: reflexo vertical de cada luz (gradiente em 'lighter' com `blur(10px)`, faixas ondulando); respingos com gotinhas saltando.
- **Profundidade de campo**: com zoom > 1,4 o fundo é desenhado com `g.filter = blur(...)`; o personagem fica nítido.
- **Primeiro plano**: `lensDrops(g, t)` (gotas na lente) nas cenas de chuva; neve em 3 camadas (longe/meio/perto desfocada).
- **Câmera na mão**: `cam` soma `noise` leve em posição e zoom (sempre igual para o mesmo t).
- Cenas de dia: feixes de sol diagonais e poeira dourada no ar. Vitrine: reflexos no vidro e bafo embaçando.
- Texto na tela sempre no idioma da narração (placa, moeda, botões, contadores).
