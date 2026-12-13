---
name: "mega-site"
description: Site cinematográfico de produto ou marca, contado pela rolagem, com imagens e vídeo de IA.
triggers:
- mega site
- site 10k
- site cinematografico
- scroll storytelling
- animacao no scroll
- produto girando
- site premium
- site de produto
- vitrine animada
- parallax
categoria: site
---

# Mega site — a rolagem conta a história do produto

Site em que cada descida da rolagem é uma cena: o hambúrguer se monta camada por camada, o café cai na xícara, o pote gira. Serve para **produto ou marca** em que o encanto é o que vende (lançamento, bebida, cosmético, cafeteria, hamburgueria premium). É o tipo de site que se cobra de R$ 5 mil a R$ 10 mil.

Negócio local cuja meta é agendar ou pedir orçamento: use `site-de-impacto`, não esta skill.

## Regra zero: objetivo claro antes de tudo
Pedido vago faz a IA derrapar: a cada rodada ela inventa um objetivo novo (100 rodadas de "melhora o site" custaram 90 vezes mais que um pedido claro e ficaram piores). Antes de construir, escreva `BRIEF.md` com:
1. **Objetivo:** a ação única (comprar, pedir no WhatsApp, ir para a loja, reservar).
2. **Público e clima:** para quem é, e o mundo visual em uma frase.
3. **Roteiro de cenas:** 4 a 7 cenas, cada uma com o que aparece, o que se move e o texto.
4. **Material real:** fotos do produto, logo, cores, dados, links de compra. Nada inventado (preço, número, depoimento ou selo só se o cliente forneceu).
5. **Proibido:** o que não pode aparecer.

## Perguntas (no máximo 4, de uma vez, com a sua recomendação primeiro)
- Qual a ação única do site?
- Qual clima? Ofereça 3 direções com nome (ex.: "guerreiro moderno: vermelho e aço", "arena gamer neon", "performance fitness limpa").
- Tem foto real do produto e logo em boa resolução?
- Onde vai publicar (domínio próprio na HostGator/Hostinger, GitHub Pages)?

Se o pedido disser "sem perguntas", decida, anote no `BRIEF.md` e avise na entrega.

## Fluxo
0. **Antes de tudo:** ler `referencias/metodo-sites-premium.md` e `site/referencias/ux-motion.md`. Escrever `PROMPT-SITE.md` (conceito, entregável, tipografia com motivo, contagem de superfícies, ênfase única, geometria, cenas = a vida de UM objeto) e aprovar só o herói no celular antes do resto.
1. **Referência e design system.** Se o usuário mandar print ou link de referência (Pinterest, site que ele gosta), extraia cores, fontes, espaçamento, raio, sombras e tom num `DESIGN.md` e siga esse arquivo. Sem referência, crie o `DESIGN.md` a partir do clima escolhido.
2. **Imagens com o Nano Banana, pela assinatura do usuário (sem API):** escreva `prompts.json` a partir do roteiro (um item por arquivo, nome final definido). Abra o gemini.google.com no navegador conectado (Claude in Chrome ou navegador do app desktop), já logado na conta do usuário, e gere uma imagem por vez com a ferramenta de imagem do Gemini (Nano Banana Pro), anexando as fotos reais como referência. Baixe e salve em `banco-de-imagens/` com o nome combinado. Sem navegador conectado: entregue o `prompts.json` para o usuário gerar. Detalhes: `referencias/assets-ia.md`. Produto sempre fiel ao real.
3. **Vídeo da cena principal:** quadro inicial e quadro final definidos por imagens que já existem no site, gerado no modelo de vídeo disponível, depois **convertido em sequência de imagens** (ver `referencias/cinema.md`). Aprove a animação principal antes de construir o resto.
4. **Construção:** Astro ou HTML estático + GSAP ScrollTrigger + Lenis. Cena por cena, cada uma testada no celular antes da próxima. Peças prontas em `pecas/efeitos.js` + `pecas/efeitos.css` (copie para o site, não importe da skill): `aurora` (fundo shader WebGL), `cartaHolo` (carta holográfica), `orbe` (vidro), `dither`, `ascii`, `cursor` próprio, `embaralhar` (texto), `magnetico` (botão) e `preloader`. Todas respeitam movimento reduzido. Use no máximo 2 ou 3 por site: efeito demais vira "cara de template".
5. **Polimento anti "cara de IA":** passe o checklist do fim desta página.
6. **Conferência com fotos:** use `site-de-impacto/scripts/servir.mjs` e `verificar.mjs` (desktop, celular e movimento reduzido) e olhe cada foto. Mega site pode passar de 5 telas, mas a primeira tela já mostra o produto, a tese e o botão da ação.
7. **Publicação:** ver `site/referencias/publicar.md`.

## Leis do mega site
1. **Vídeo nunca entra solto.** Todo vídeo vira sequência de quadros desenhada num `<canvas>` conforme a rolagem: desce, a cena anda; sobe, ela volta. MP4 solto trava e pesa.
2. **Nada por trás do vídeo.** Não deixe a foto original atrás da sequência; o primeiro quadro **é** a imagem da cena.
3. **Recorte limpo.** Fundo removido de cada quadro (BiRefNet ou similar); confira a borda sobre fundo amarelo antes de usar.
4. **Profundidade de verdade.** Parallax com camadas: o que está perto anda mais e fica levemente desfocado, o que está longe quase não se mexe. Sombra na parede anda 1/4 do objeto.
5. **Celular é prioridade.** Quadros menores (720 px) e menos quadros no celular; animação testada no celular de verdade; nada de pin que canse o polegar (`end` máximo `+=150%` no celular).
6. **Leve.** Lighthouse mobile ≥ 90: pôster estático primeiro, quadros em WebP, carregamento progressivo, nada de vídeo pesado no primeiro carregamento.
7. **Completo em repouso.** Com movimento reduzido ou sem JS, a página mostra o último quadro de cada cena e todo o texto.
8. **Texto legível.** Subtítulos com peso (600+), contraste alto sobre a cena, nenhum texto fino perdido em espaço vazio.

## Checklist anti "cara de IA"
- [ ] Nada de gradiente roxo→azul, creme + serifa + terracota, cards iguais arredondados, emoji como ícone.
- [ ] Tipografia com personalidade, em escala grande; um acento de cor só.
- [ ] Textos específicos do produto ("12 g de proteína por lata"), nunca "qualidade e tradição".
- [ ] Cada seção tem um motivo para existir; sem seção repetida.
- [ ] Nenhum elemento cortado, nenhum objeto passando por trás de borda, nenhum vidro ou artefato no meio do vídeo.
- [ ] O botão da ação aparece na primeira tela e no fim, com o mesmo destino.

## Entrega
Até 8 linhas: objetivo, clima, as cenas, o que foi gerado por IA, o peso da página no celular, nota do Lighthouse, link publicado e o que foi decidido sem perguntar.
