---
name: site
description: "Ponto de partida de qualquer site: landing page, institucional, portfólio, vitrine ou loja."
triggers: [site, landing page, landing, institucional, portfolio, portfólio, vitrine, loja, e-commerce, ecommerce, pagina, página, astro]
categoria: site
---

# Site

Skill-mãe de sites. Decide o tipo, aplica a stack padrão e chama as outras skills **só quando a etapa pedir**.

## 1. Tipo de site → stack padrão
| Tipo | Stack | Deploy |
|---|---|---|
| Landing page / institucional | Astro estático + CSS próprio; GSAP + Lenis só se houver animação de scroll | GitHub Pages |
| Portfólio / vitrine | Astro + Content Collections (cada projeto em Markdown) + i18n nativo se bilíngue; GSAP ScrollTrigger + Lenis | GitHub Pages |
| Loja / e-commerce | **Pergunte antes de começar:** plataforma pronta (Shopify, Nuvemshop) ou Astro com checkout externo (Stripe, Mercado Pago). Nunca guarde dados de cartão no site | Conforme a plataforma |

Detalhes de Astro: nota `vault/docs/Astro 7 - i18n, colecoes e fontes.md` (Node ≥ 22.23; fora de `<usuario>.github.io` precisa de `base: "/repo"`).

## 2. Fluxo
1. **Brief curto** (no máximo 3 perguntas): objetivo, público, conteúdo real disponível. Ideia vaga → `idea-refine`.
2. **Estrutura**: seções da página e chamadas para ação, numa lista. Projeto grande → `planning-and-task-breakdown`.
3. **Construção**: `frontend-ui-engineering`. Animação de scroll → skills do plugin gsap-skills. 3D → `site-3d`.
4. **Qualidade**: `performance-optimization` e `browser-testing-with-devtools`.
5. **Publicação**: `shipping-and-launch`. GitHub Pages: envie a `main` **antes** de ativar o Pages.

## 3. Padrão de entrega (checklist)
- Direção visual própria: tipografia forte, conteúdo real, nada de "roxo de IA" nem layout genérico de template.
- Lighthouse mobile ≥ 90 em performance, acessibilidade, boas práticas e SEO.
- `<title>`, meta description, Open Graph, favicon, `sitemap.xml`, `robots.txt`.
- Imagens em AVIF/WebP com `width`/`height`; fontes auto-hospedadas.
- Animações com `prefers-reduced-motion` e botão de pausar quando passarem de 5 s.
- Formulários com label, validação e mensagem de sucesso/erro; nada de segredo no front.
- Loja: página de produto, carrinho, frete e política de troca visíveis.

## 4. Economia
Comece pelo menor site que cumpre o objetivo. Não instale framework, CMS ou biblioteca sem necessidade clara.
