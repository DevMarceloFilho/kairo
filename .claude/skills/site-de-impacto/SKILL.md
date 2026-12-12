---
name: site-de-impacto
description: Refaz um site inteiro e entrega uma página que para o dedo de quem rola o feed e leva o visitante a UMA ação (o objetivo do site), que ele entende e conclui já na primeira tela do celular — uma grande ideia tirada do mundo do próprio negócio, direção de arte com coragem, página curta, tudo desenhado em código (sem imagem de IA) e conferido com fotos antes de entregar. Lê o site, pergunta só o que falta e muda o resultado (poucas perguntas, de uma vez, antes de construir), depois constrói, fotografa e conserta. Se o pedido disser "num prompt só" ou "sem perguntas", ou não houver ninguém pra responder, decide sozinha e avisa o que escolheu. Use quando pedirem "refaz esse site", "refaz esse site num prompt só", "site que chama atenção", "deixa esse site absurdo", "site de impacto", "transforma esse site feio".
categoria: site
---

# Site de impacto — um site que para o dedo

O que sair desta sessão é o que vai pra tela. Então: leia tudo, **pergunte o
que faltar** (só o que muda o site, veja "Quando perguntar"), decida o resto
com convicção, construa, **olhe o que construiu** e conserte antes de
entregar.

Onde está `<skill>` abaixo, leia como a pasta desta skill.

## As 8 leis (não se negocia nenhuma)

1. **Um objetivo só.** O site existe pra fazer o visitante tomar **uma** ação
   (reservar, agendar, pedir orçamento, comprar). Se o pedido disser o
   objetivo, tudo na página serve a ele: o topo, o momento-assinatura e
   **todos** os botões levam à mesma ação, e o que não ajuda sai ou vai pro
   rodapé. Se o pedido não disser e o próprio site deixar claro qual é a ação
   principal (a reclamação de um cliente, o que mais vende, o que é difícil
   de fazer hoje), escolha e **diga qual escolheu** na entrega. Se ficar
   entre duas ações, pergunte (veja "Quando perguntar"). Nunca ofereça dois
   jeitos de fazer a mesma coisa.
2. **A primeira tela resolve.** No celular (390 × 844), **sem rolar**, um
   estranho entende em 3 segundos o que é o negócio e o que dá pra fazer
   aqui, e **faz a ação inteira ali**: tudo o que ele precisa escolher (o
   quê, quanto, pra quando) e o botão que conclui cabem na primeira tela.
   Um botão que já sai com uma escolha padrão não basta se o lugar de
   trocar essa escolha fica lá embaixo. O resto da página é reforço pra
   quem ainda está em dúvida, nunca pré-requisito. **Rolagem é custo:** a
   página inteira tem no máximo **5 telas** de celular, e menos é melhor.
3. **Verdade do cliente.** Só usa dado que está no site original: nomes,
   preços, horários, endereço, história, recados. **Nada inventado**: nenhum
   número novo ("+5.000 clientes"), nenhum depoimento ou nota de estrelas,
   nenhuma chave Pix, nenhum selo, nenhum prêmio. Se o original tem 3 recados,
   os 3 recados aparecem com o nome que está lá — e mais nenhum.
4. **Sem imagem gerada por IA e sem foto de banco.** Todo visual é desenhado em
   código: SVG, `<canvas>`, CSS. É isso que deixa o site com cara própria. (Foto
   real do cliente que já esteja na pasta pode ser usada.)
5. **Três arquivos**: `index.html`, `estilo.css`, `app.js` na pasta do site.
   Biblioteca só do cdnjs com versão fixa (GSAP 3.12.5 + ScrollTrigger, nada
   além). Fonte só do Google Fonts. Nada de framework, nada de build.
6. **Completo em repouso.** Todo texto aparece sem JavaScript e com "reduzir
   movimento" ligado. A animação nasce de um estado visível; nunca deixe
   conteúdo parado em `opacity: 0` esperando um gatilho.
7. **Celular é uma composição própria**, pensada em 390 px — não o desktop
   espremido. Nenhum vazamento lateral.
8. **Pergunta pouco, e antes de construir.** Dúvida que muda o site vira
   pergunta (veja "Quando perguntar"). Dúvida de gosto ou de detalhe, escolha
   a opção mais específica ao negócio e siga.

## Quando perguntar

Pode perguntar. Você não é obrigado a acertar de primeira no escuro. A regra:
pergunte o que **muda o site** e que **o material não responde**.

**Pergunte quando:**

- O objetivo não está no pedido e o site aponta pra mais de uma ação
  principal (ex.: reservar mesa ou pedir delivery).
- Falta, ou aparece de dois jeitos, um dado sem o qual a ação não fecha: o
  número do WhatsApp, o preço de um item, o horário.
- Não dá pra saber se algo precisa ser mantido: logo, cor da marca, foto real
  do cliente.
- O pedido em si está ambíguo: qual site, qual página, onde salvar.

**Não pergunte:**

- O que o site original já responde. Leia antes.
- Gosto: cor, fonte, estilo, qual ideia usar. Isso é decisão sua, é o
  trabalho da skill.
- Confirmação: "posso seguir?", "gostou da ideia?".

**Como perguntar:**

- No fim do passo 1, com o `VERDADE.md` escrito, e antes do passo 2. Tudo de
  uma vez, no máximo 4 perguntas.
- Perguntas objetivas, com opções, e a sua recomendação primeiro.
- Depois que começar a construir, não pare pra perguntar: decida, anote e
  avise na entrega.

**Sem ninguém pra responder:** se o pedido disser "num prompt só" ou "sem
perguntas", ou se a skill estiver rodando sozinha (em lote, por script, por
subagente), não pergunte. Escolha a opção mais específica ao negócio, anote
no `VERDADE.md` e diga na entrega o que escolheu. Dado que falta continua
sem ser inventado (lei 3): o que não tem, fica de fora.

## O processo — 6 passos, nessa ordem

### 1. Ler e anotar a verdade (rápido)

Leia o site original inteiro. Escreva `VERDADE.md` na pasta do site com:
o que vende, cada preço, cada horário, endereço, contato, cada pessoa, cada
recado/depoimento real, e **a coisa mais específica** que só esse negócio tem
(ex.: "só atende com hora marcada", "o mesmo barbeiro há 15 anos",
"devolve o carro no mesmo dia"). Essa lista é o seu estoque de material.
Tudo que for pra página sai dela.

Na primeira linha do `VERDADE.md`, escreva o **objetivo**: a ação única que o
visitante deve tomar. Copie do pedido. Se o pedido não disser e o site deixar
claro, escolha e anote o porquê em uma linha.

No fim do `VERDADE.md`, liste as **dúvidas em aberto**. As que mudam o site
viram pergunta agora, antes do passo 2 (veja "Quando perguntar"). As outras
você decide e anota ali mesmo.

### 2. A grande ideia

O site precisa de **uma** ideia que só esse negócio poderia ter, virada em
interação. Procure o **objeto-assinatura** do mundo do cliente — a ferramenta,
o ritual, a unidade de medida, a hora do dia, o cheiro — e faça o visitante
**mexer nesse objeto pra tomar a ação**. A ideia mora na primeira tela.

**A ideia é a ação.** O momento-assinatura é o próprio jeito de fazer a ação
principal (escolher, montar, marcar), não um enfeite que vem antes dela nem
uma cena que só aparece depois de rolar. Se a ideia é linda mas empurra a
ação pra baixo, ou não leva ninguém a agir, troque de ideia.

**Teste da troca:** troque o nome do negócio por um concorrente do mesmo ramo.
A ideia continua funcionando? Então é genérica. Volte e fique mais específico.

Como pensar (exemplos, não receitas):

| Negócio | Genérico (proibido) | Específico (o caminho) |
|---|---|---|
| Floricultura com entrega no mesmo dia | galeria de buquês, "flores para todos os momentos" | a primeira tela é **um buquê que a pessoa monta**: cada toque acrescenta uma flor do catálogo real, com o nome e o preço dela, e o total sobe junto; o buquê pronto é o botão de pedir |
| Barbearia | galeria de cortes | a cadeira gira e mostra o serviço e o preço; embaixo dela, os horários livres de hoje; tocar num horário já é agendar |
| Contador | ícones de gráfico | o próximo prazo do cliente contando em dias, com um botão só: "quero entregar antes disso" |
| Oficina | foto de carro | o painel do carro com as luzes de aviso; a pessoa toca na luz que acendeu no dela e pede o orçamento daquilo |

Antes de escrever código, escreva no topo do `index.html`, como comentário,
quatro linhas: **Ideia** (uma frase), **Momento-assinatura** (a interação que
ninguém vai esquecer), **Tese** (a frase que a pessoa leva embora) e
**Primeira tela** (o que a pessoa lê, o que escolhe e onde toca, sem rolar).

### 3. Direção de arte com coragem

Dê nome a um **mundo visual** (ex.: "oficina de bairro com luz fria de fim de tarde",
"balcão de mármore com luz de neon de bairro"). Dele saem:

- **Paleta**: 4 a 6 cores com nome do mundo (`--grafite`, `--giz`,
  `--neon`). Contraste alto. **Um** acento forte, usado com disciplina.
- **Duas fontes**: uma de título com personalidade forte (procure no Google
  Fonts algo com caráter: Fraunces com eixos `SOFT`/`WONK`, Bricolage
  Grotesque, Instrument Serif, Anton, Syne, Unbounded, Dela Gothic One,
  Gloock…) e uma de texto limpa. Evite Inter/Roboto como título.
- **Escala grande, com medida**: o título do topo é grande e encostado
  (`font-size: clamp(2.6rem, 11vw, 11rem)`, entrelinha 0.85–0.95), mas no
  celular **ele e o desenho juntos não passam de metade da tela**: a outra
  metade é da ação. Tipografia **é** a ilustração principal.
- **Textura**: grão sutil (SVG `feTurbulence`), luz, sombra projetada —
  o site precisa ter "matéria", não ser chapado.

**Proibido (é a cara de site feito por IA):** creme `#F4F1EA` + serifa +
terracota; gradiente roxo→azul; tudo centralizado; fileira de cards iguais
arredondados com sombra; emoji como ícone; "Bem-vindo ao nosso site";
seções todas do mesmo tamanho uma embaixo da outra; ícone genérico de
estrelinha/coração/check.

### 4. A cena (página curta: a primeira tela faz o trabalho)

Comece pela primeira tela do celular. Ela tem, nesta ordem de importância:

1. **O que é e o que dá pra fazer**, numa frase que um estranho entende
   (a tese pode ser ela, se for clara; se for só bonita, ponha uma linha
   simples embaixo).
2. **O momento-assinatura, que é a ação**: as escolhas que a pessoa precisa
   fazer (o quê, quanto, pra quando), com o preço à vista.
3. **O botão que conclui**, já com a mensagem montada a partir das escolhas.

**Teste do estranho:** tampe tudo que está abaixo da primeira tela. Quem
nunca viu o negócio sabe dizer o que é, o que dá pra fazer ali, e consegue
fazer? Se a resposta for "depois de rolar", refaça a primeira tela.

Abaixo dela, **no máximo 3 blocos curtos**, só com o que ajuda quem ainda
está em dúvida, e depois o rodapé:

- **Prova:** o fato mais específico do negócio (os anos de casa, o prazo, a
  pessoa que faz) e os recados reais dos clientes, com o nome que está lá.
- **O que mais tem:** o resto do cardápio/serviços com **preço visível**, em
  lista compacta. Não precisa de cena: precisa dar pra ler rápido.
- **Gente:** a história real (nomes reais) em poucas linhas.
- **Rodapé:** endereço, horário, mapa em link e, se o negócio tiver uma
  segunda ação (encomenda, orçamento especial), ela mora aqui, em uma linha.

Não precisa entrar tudo o que o site original tinha: o que não ajuda a
decidir fica resumido ou fica de fora. O que entrar, entra sem mudar o dado.

Regras da cena:

- **Um movimento forte na página**, e ele está na primeira tela, respondendo
  ao toque da pessoa. Nos blocos de baixo, no máximo um detalhe discreto
  cada (número que conta, desenho que se traça). **Nada de seção presa
  (pin)** que obrigue a rolar várias telas pra passar.
- **Algo vivo**: pelo menos uma coisa reage ao agora real (fuso de São Paulo):
  "aberto agora / abre às 9h", "próximo horário em X min". Use só horários
  que estão na verdade do cliente.
- **Conversão sem pressão:** botão de WhatsApp fixo no celular (com área
  segura), mensagem já escrita no link (`wa.me/<número>?text=`), preço sempre
  à vista. Nada de pop-up, contagem regressiva falsa ou "últimas unidades".
- **Mensagem sem buraco:** a mensagem pronta nunca sai com campo em branco.
  Se a pessoa não preencheu algo opcional (o nome, por exemplo), essa linha
  some da mensagem.
- **Texto:** frases curtas, na língua do cliente, específicas. Proibido:
  "experiência única", "qualidade e tradição", "venha conferir", "!!!".
  Melhor "Sai às 6h. Às 6h15 já acabou o primeiro tabuleiro." do que
  "Pão fresquinho todos os dias".

### 5. Construir

Abra `<skill>/referencias/tecnicas.md` — tem os blocos testados (esqueleto
com GSAP, revelação segura, título que se monta, número
que conta, fundo que muda de cor, partículas em canvas, traço de SVG, relógio
vivo, botão fixo no celular, grão). Use os blocos, adapte à sua ideia.

Ordem de construção:
1. HTML semântico com **todo** o conteúdo (um `<h1>` só, `alt` em toda imagem,
   todo link com destino).
2. CSS com os tokens da direção de arte no `:root`, composição do celular
   escrita junto (não depois).
3. JS de movimento por cima, com `prefers-reduced-motion` respeitado.
4. Ilustrações em SVG/canvas desenhadas à mão para o mundo escolhido (o produto,
   a ferramenta, a fachada) — capriche: é o que dá identidade.

### 6. Fotografar, olhar e consertar (obrigatório — 2 voltas)

```
node <skill>/scripts/servir.mjs --pasta <pasta-do-site> --porta 4700
node <skill>/scripts/verificar.mjs --url http://localhost:4700 --saida <pasta-do-site>/verificacao
```

(Rode o servidor em segundo plano; se faltar `playwright-core`, rode
`npm i playwright-core` na pasta acima do site.)

Depois **abra e olhe cada foto** em `verificacao/desktop/` e
`verificacao/celular/` e leia `verificacao/RELATORIO.md`. Confira, foto a foto:

- [ ] O topo, sozinho, faria alguém parar de rolar? Se parece "um site
      bonitinho", não basta — aumente a ideia, a escala ou o contraste.
- [ ] **Primeira tela (abra `celular/passo-01.png`):** só com essa foto,
      um estranho sabe o que é o negócio e o que dá pra fazer? As escolhas
      (o quê, quanto, pra quando) e o botão que conclui estão **todos** nela?
      O relatório lista o que dá pra tocar na primeira tela e em que altura
      da página está o primeiro campo de escolha: tem que estar antes de 1,0.
- [ ] **Tamanho:** o relatório diz quantas telas a página tem no celular.
      Passou de 5? Corte blocos, não aperte a letra.
- [ ] **Objetivo:** todos os botões levam à ação principal? Existe algum
      segundo jeito de fazer a mesma coisa? Tire.
- [ ] **Mensagem:** abra o link do botão sem preencher nada e depois
      preenchendo tudo. Alguma linha sai em branco? Conserte.
- [ ] Algum texto cortado, sobreposto, ilegível em cima do fundo?
- [ ] Alguma seção vazia ou com conteúdo invisível (animação travada)?
- [ ] O celular tem composição própria e o botão de WhatsApp aparece?
- [ ] Algum dado que **não** está em `VERDADE.md`? Tire.
- [ ] O relatório acusou erro de console, vazamento lateral ou link morto?

Conserte tudo e rode de novo. Só entregue depois da segunda volta limpa.

## Entrega

Responda em até 8 linhas, em português simples: o objetivo (e se veio do
pedido, de uma resposta ou foi você que escolheu), a ideia, o
momento-assinatura, o que a pessoa faz na primeira tela sem rolar, quantas
telas a página tem no celular, o que está vivo na página, o que foi conferido
nas fotos, e o que você decidiu sem perguntar. Sem jargão.
