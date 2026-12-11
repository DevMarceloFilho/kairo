---
name: mundo-vivo
description: Vídeo explicativo em vetor chapado, colorido e vivo; motor próprio sem custo.
triggers: [mundo vivo, vetor chapado, estilo explicativo colorido, video explicativo animado, modelo lindo, estilo capivara]
---

# Mundo Vivo

> **Áudio (pedido do usuário, 2026-11-28): nos vídeos narrados, só a narração.** Nada de efeitos, ambiente ou trilha, a não ser que ele peça. Junte o vídeo direto com a voz (loudnorm -14 LUFS).

Desenho vetorial chapado, saturado, cheio de movimento. Aprendido em 2026-11-27 a partir de um vídeo de
referência que o usuário enviou ("learn style, animations, art"). Tudo desenhado por código (canvas 2D).
Teste original (capivaras): `referencias/teste.mp4`, `referencias/cenas.jpg`. Aprovado pelo usuário ("ficou muito bom").
Nível de atuação pedido: ver `ATUACAO.md` (tudo vivo, pose grande, atraso nas pontas, comer, contato com a água).

Antes de desenhar, veja `referencias/cenas.jpg` e leia `~/.claude/animacao-qualidade.md`.

## Originalidade (obrigatório)
A referência é de um canal conhecido (Kurzgesagt, versão em português). Aproveite só a técnica.
Nunca copie personagens (os pássaros), cenas, textos, áudio, logotipo nem o nome do canal.

## Arte
- **Sem contorno preto.** Volume por 2 ou 3 tons chapados + fio de luz claro na borda de cima.
- **Cápsulas** (traço grosso de ponta redonda) para brilho em pedra, pelo, água e cipó.
- **Profundidade:** fundo claro e azulado; meio saturado; frente em silhueta marinho/roxo emoldurando.
- **Contraste complementar:** personagem quente (laranja, roxo-avermelhado) contra turquesa e verde.
- **Membros de trás** em tom mais frio e escuro, para separar a profundidade.
- Formas orgânicas arredondadas: moitas e nuvens são bolhas fundidas; luz recortada por dentro (`inside`).
- **Olho:** anéis concêntricos, dois brilhos, pálpebra da cor da pele.
- **Mesmo cenário, outra paleta:** dia e noite saem do mesmo desenho (`DAY` / `NIGHT` em `scenes.js`).
- Brilho suave em sol, lua, vaga-lume; faixas de luz diagonais bem fracas (alpha ~0.04).

## Animação
- **60 fps.** Cada quadro é função pura do tempo.
- **Nada fica parado:** água com reflexos, nuvens, folhas ao vento, insetos, respiração, piscada, estrelas.
- **Câmera sempre andando** com paralaxe por camadas (`view(g, cam, depth)`: 0 céu, 1 personagens, 1.3 frente).
- Personagem: antecipa (agacha), pula em arco, amassa ao cair; cabeça gira pelo pescoço sem emenda visível.
- **Transições sem corte seco:** círculo que se abre (`circleWipe`) e tronco passando na frente (`trunkWipe`).
  Vistas na referência e ainda não implementadas: painel dividido que desliza, mergulho/zoom entre cenas,
  linha do tempo horizontal rolando.
- Medido na referência: 27 cortes secos em 10:38 pelo detector do ffmpeg (heurística). Nas cenas com movimento
  que foram medidas, de 23% a quase 100% da imagem muda em 3 s. Há também pausas paradas.

## Quadro informativo
Fundo próprio em degradê; régua com linhas finas e marcas brancas; linha tracejada que se desenha com ponta;
etiquetas coloridas com sombra deslocada que entram com `back()` (passa do ponto e volta), uma de cada vez,
**nunca em cima do personagem**. Medidas devem ser proporcionais ao desenho e o dado precisa ser verdadeiro.

## Criar um vídeo novo
1. Roteiro aprovado; peça áudio e SRT ao usuário (o teste não tem voz nem legendas).
2. `cp -r ~/.claude/skills/mundo-vivo/engine ~/shorts/<nome>/motor`. Não edite o motor da skill.
3. `web/flat.js`: formas, natureza (`bush, leaf, palm, fern, cloud, rock, rays, dragonfly, butterfly`),
   câmera (`layer, view`). `web/capy.js`: modelo de personagem em partes (use como molde; crie novos).
4. `web/scenes.js` é o exemplo: reescreva as cenas e `DURATION`.
5. `node render.cjs stills 3.9,12 out/s1` → olhar; `python folha.py out/s1 3 640` monta a folha.
6. **`node render.cjs overlap 60`**: sobreposição entre grupos. Tem de dar 0 em todos.
   Cada grupo novo (personagem, rótulo, inseto) precisa de `show('nome')` na cena e de entrar na lista
   `phases` em `web/main.js`. Cenário e transições ficam fora do teste: confira no olho.
   Para confiar no teste, provoque um erro uma vez e veja se ele acusa; confira `desenhou: true`.
7. `python som.py` (adapte os tempos), `node render.cjs video out/video.mp4`, juntar com ffmpeg.

Python com numpy/Pillow: `~/shorts/stick3d/.venv/Scripts/python`. Playwright e ffmpeg já configurados.

## Atuação (v2, 2026-11-27)
- **Caminhada sem deslizar:** plano de passos (`footPlan` em `scenes.js`): cada apoio é um ponto fixo no chão,
  inclusive na parada. Prove com `node render.cjs feet` (deslizePx 0).
- **Inércia:** cabeça atrasa com a aceleração; `spring()` em orelha, cabeça e barriga ao parar ou pousar.
- **Câmera com quadros-chave** (`camAt`): segue a ação, aproxima e mergulha no olho; o círculo nasce do olho.
- Vida extra: bocejo copiado pelo filhote, peixe com respingo, bando distante (desenhar atrás do cenário),
  poeira nas pisadas. `node render.cjs steps` antes do `python som.py` (som das pisadas).
- `python tiras.py nome t0 passo n` (rodar dentro do motor): quadros consecutivos para revisão.

## Vídeo longo com narração (engine-v2, 2026-11-27: "O último dia dos dinossauros", 10 min)
Projeto de referência: `~/shorts/extincao-dinos/` (roteiro com fontes, ESTADO.md, ATUACAO.md). Copiar:
`cp -r engine-v2 ~/shorts/<nome>/motor && mv ~/shorts/<nome>/motor/tools ~/shorts/<nome>/tools`.
- **Roteiro** `roteiro.md` com falas `- [n.m] texto`. `tools/voz_guia.ps1` gera voz guia do Windows (Daniel, 1.14);
  `tools/timeline.py [pasta_wavs]` gera `web/timeline.js` (LINES, CAPS, TOTAL), `out/narracao.wav` e `out/legendas.srt`.
  Com a narração real do usuário: um WAV por fala e rodar de novo; as cenas se ajustam sozinhas (`say(id, 'trecho')`).
  Se a plataforma dele gera um arquivo só: `tools/alinhar.py narracao.mp3 pasta` corta por fala (pausas + DP).
  Peça: uma fala por parágrafo, mesmo texto do roteiro. Conferir buracos entre tomadas com `node render.cjs info`.
- **Cenas** em `web/capN.js`: cada tomada `{ id, a, b, tin: { kind: 'fade'|'iris'|'slide'|'trunk'|'cut', dur }, draw }`;
  `film.js` junta. Câmera por quadros-chave `camAt([[t, cx, cy, zoom], ...])`.
- **Bichos** `web/dinos.js`: trex, edmonto, trike, quetzalFly/quetzalWalk, mammal, bird (+ mosasaur/ammonite em cap4).
  Corpo = um tubo contínuo (espinha + larguras) com barriga clara, listras do dorso e luz na borda de cima.
- **Andar**: `gait.js` `gaitPlan` (pés plantados, passada e apoio pela velocidade, `startRest` para sair parado).
- **Cenário** `world.js` `valley(nome, paleta)` com `back/bank/front`; `front({ frame: 'top bottom' })` prende a moldura
  à tela (moldura presa ao mundo tampava os bichos nas panorâmicas). Paletas vivas; `shiftPal` para inverno/fogo.
- **Grafismo** `ui.js`: título, etiqueta de local, ficha de espécie, pílulas, legenda (só com `--legenda 1`).
- **Testes**: `node render.cjs audit de ate 30` acusa andar de ré, voar/nadar ao contrário, corpo entrando em corpo na
  mesma raia, corpo entrando em objeto (`solid`) e pé apoiado deslizando. Registre cada bicho com `id` e `lane`.
  Provado provocando erros (ré, voo ao contrário, deslize). Bancada: `node render.cjs stills 1 out/x --lab nome`.
- **Som provisório** `tools/som.py de ate saida.wav` (sintetizado + voz guia + abaixa o ambiente na fala).

### Ritmo e narração (pedidos do usuário, 2026-11-28)
- **Nenhuma tela parada mais de 5–6 s.** Começar direto na ação (gancho no bicho principal, nada de 40 s de paisagem).
  Use `cuts` (vários ângulos com `camCuts`) nas cenas de mundo e `views`/`autoViews` (câmera virtual por cima da tomada)
  nos quadros informativos. Confira com `python tools/ritmo.py 5.5`. Rótulos e títulos ficam presos à tela (`screen(g)`).
- **Narração pelo Darkplanner** (API do usuário; chave em `~/.config/darkplanner/key`, nunca no projeto nem no vault):
  `tools/darkplanner.py <voz> pasta` (roteiro inteiro com `<break time="1.2s"/>`, 1 áudio por vídeo) →
  `tools/alinhar_srt.py audio.mp3 legenda.srt narracao-falas` → `tools/timeline.py narracao-falas`.
  Voz usada: Victor Power (5a02ba6b-0eac-436e-9305-dc015e320b72), sotaque brasileiro, tom de documentário.
- **Bichos certos para a época:** mamífero do Cretáceo com cara de gambá pequeno (Alphadon), nada de rato ou guaxinim.

### Erros desta rodada (não repetir)
| Erro | Correção |
|---|---|
| T. rex com joelho para trás e corpo em pedaços | IK com joelho para a frente; corpo num tubo só |
| Pescoço do hadrossauro enrolando para trás | ângulos absolutos por segmento, não somados |
| Crista em forma de pente | faixa contínua com borda, balançando com atraso |
| Asa de pterossauro parecendo vela | vista de cima: asa de longe acima do corpo, de perto abaixo |
| Moldura da frente tapando bichos na panorâmica | moldura presa à tela |
| Ficha da espécie em cima do bicho | posicionar onde o assunto não passa |
| Troca de 4 para 2 patas pulando 20 px | `startRest` e mesma numeração das patas |
| Peixe que dá a volta acusado como "ao contrário" | id novo a cada volta |
| Bicho passando dentro de moita/outro bicho | raias diferentes ou trajetos que não se cruzam |
| "Mais alto que uma girafa" | conferir o dado: "da altura de uma girafa" |
| Mapa irreconhecível | contornos com lon/lat reais |
| Mamífero com cara de rato, depois de guaxinim | Alphadon: focinho longo, cara clara, orelha pequena, sem máscara |
| Toca: bicho atravessando a parede do túnel | andar sobre o piso do túnel (curva), túnel abaixo da linha do chão |
| Abertura de 40 s sem ação | gancho no T. rex; corte a cada 3–5 s |

## Limites conhecidos
- Um só animal, de lado. Não há voo de personagem principal, figura humana, multidão, lava, mapa ou espaço.
- Densidade menor que a da referência. Não há legendas neste motor.
