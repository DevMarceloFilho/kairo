---
name: "site"
description: "Ponto de partida de qualquer site: modo, stack, segurança e publicação."
triggers:
- site
- landing page
- landing
- institucional
- portfolio
- portfólio
- vitrine
- loja
- e-commerce
- ecommerce
- pagina
- página
- astro
- publicar site
- hospedagem
- dominio
categoria: site
---

# Site

Skill-mãe de sites. Decide o **modo**, aplica a stack padrão e chama as outras skills só quando a etapa pedir.

## 1. Qual modo
| O cliente quer… | Modo | Skill |
|---|---|---|
| Que o visitante **faça uma ação** (agendar, pedir, orçamento): barbearia, clínica, oficina, padaria, contador | **Impacto**: página curta, a ação na primeira tela do celular, tudo desenhado em código | `site-de-impacto` |
| **Encantar com o produto ou a marca**: lançamento, bebida, cosmético, cafeteria/hamburgueria premium, portfólio de alto nível | **Mega**: rolagem cinematográfica, imagens e vídeo de IA, cenas | `mega-site` |
| Loja com carrinho e pagamento | **Loja**: pergunte antes se é plataforma pronta (Shopify, Nuvemshop) ou Astro com checkout externo (Stripe, Mercado Pago). Nunca guarde cartão | esta skill + `frontend-ui-engineering` |
| Restaurante que vive de delivery | **Pedido próprio**: cardápio que monta o pedido e manda pelo WhatsApp (foge da taxa do iFood) | `site-de-impacto` |

Na dúvida entre impacto e mega: o que fecha a venda do **cliente final** é agir rápido (impacto) ou se encantar (mega)?

## 2. Antes de construir: objetivo claro
Pedido vago faz a IA derrapar e gastar dezenas de rodadas. Sempre registre, no `VERDADE.md` (impacto) ou no `BRIEF.md` (mega): objetivo único, público, clima, material real e o que é proibido. No máximo 4 perguntas, de uma vez, com a sua recomendação primeiro.

## 3. Stack padrão
- **Impacto:** HTML + CSS + JS em 3 arquivos, GSAP do cdnjs (regras da `site-de-impacto`).
- **Mega / portfólio:** Astro estático + GSAP ScrollTrigger + Lenis; i18n nativo se bilíngue. Detalhes do Astro: `vault/docs/Astro 7 - i18n, colecoes e fontes.md`.
- **3D de verdade (WebGL):** `site-3d`. Vídeo transformado em quadros resolve a maioria dos casos de "produto girando" e é mais leve.
- **Animação de scroll:** skills do plugin gsap-skills.

## 4. Toda entrega passa por
1. **Conferência com fotos:** `site-de-impacto/scripts/servir.mjs` + `verificar.mjs` (desktop, celular, movimento reduzido), olhando cada foto, em 2 voltas.
2. **Segurança:** skill `blindagem-site` (nível B1/B2/B3, os 20 requisitos e `checar.sh` no site publicado). SEO e LGPD: `referencias/seguranca-seo.md`.
3. **Desempenho:** Lighthouse mobile ≥ 90 nas quatro categorias (`performance-optimization` se não bater).
4. **Publicação:** `referencias/publicar.md`. Publicar em produção do cliente exige o ok do usuário.

## 5. Reaproveitar
Todo site feito vira **modelo do nicho** em `modelos/<nicho>/` (troca logo, cores, fotos e dados). Site não vendido para um cliente vira prévia para o próximo do mesmo nicho. Para vender: `vender-sites`.

## 6. Economia
Comece pelo menor site que cumpre o objetivo. Sem framework, CMS ou biblioteca sem motivo claro. Reaproveite modelo antes de começar do zero.
