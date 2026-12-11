---
type: doc
tags: [doc, astro, i18n, frontend]
date: 2026-11-16
---
# Astro 7 - i18n, colecoes e fontes

Config do Astro 7 usada no portfólio: i18n nativo, Content Collections com glob() e Fonts API auto-hospedada.

## Essencial
- Requer Node ≥ 22.23.
- i18n: com `prefixDefaultLocale: false` (padrão), o idioma padrão fica na raiz de `src/pages/` e os outros em `src/pages/<locale>/`; o nome da pasta = item de `locales`.
- Coleções em `src/content.config.ts` com `loader: glob(...)`; Zod vem de `astro/zod`. O `id` sai do nome do arquivo (`slug` no frontmatter sobrescreve).
- Fonts API: `fontProviders.fontsource()` baixa e auto-hospeda no build.

## Exemplo
```js
// astro.config.mjs
i18n: { locales: ["pt", "en"], defaultLocale: "pt", routing: { prefixDefaultLocale: false } },
fonts: [{ provider: fontProviders.fontsource(), name: "Inter", cssVariable: "--font-inter" }]
```
```ts
import { glob } from "astro/loaders";
const projects = defineCollection({ loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }) });
```

## Armadilhas
- GitHub Pages fora de `<usuario>.github.io` exige `base: "/repo"` além de `site`.
- Deploy: `withastro/action@v6` + `actions/deploy-pages@v5`.

## Fonte
github.com/withastro/docs, src/content/docs/en/guides: internationalization.mdx, content-collections.mdx, fonts.mdx, deploy/github.mdx

## Relacionados
- [[_Docs]]
- [[Portfolio Dev]]
- [[Usar Astro, GSAP e Lenis no portfolio]]
