# Arsenal externo do Kairo

Só instale quando o pedido precisar, e com aprovação do usuário. Antes de instalar, abra o repositório e confira se existe e está ativo.
Instalação: `npx skills add <repo>` (skills) ou config de MCP (MCPs).

| Time | Quando acionar | Ferramenta (repo) |
|---|---|---|
| Design | todo site antes de entregar: tirar a "cara de IA" | Taste (`Leonxlnx/taste-skill`), Impeccable (`pbakaus/impeccable`) |
| Design | escolher paleta, fonte e padrão de UI por nicho | UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`) |
| Cores | teoria a fundo: espaços de cor, APCA, gradientes, nomes | Color Expert (`meodai/skill.color-expert`) |
| Design | polimento de UI e animação (já instaladas: emil-design-eng e mais 6) | Emil Kowalski Skills (`emilkowalski/skills`, MIT) |
| Design | ler o layout do Figma do cliente e gerar código fiel | Conector Figma (MCP oficial, conectar no claude.ai) |
| Animação web | timeline visual pra animar 3D e elementos do site | Theatre.js (`theatre-js/theatre`) |
| Animação web | logos, ícones e diagramas SVG animados, leve | SVG.js (`svgdotjs/svg.js`) |
| Qualidade | abrir o site, clicar, tirar print, testar celular | Playwright MCP (`microsoft/playwright-mcp`) |
| Clientes | lista de negócios locais sem site ou com site ruim | Google Maps Scraper Kit (`Mahanalcoach/google-maps-scraper-kit`) |
| Clientes | oferta irresistível, preço, garantia | Hormozi Skills (`alexsmedile/hormozi-skills`) |
| Clientes | mensagem de abordagem fria | Cold Outreach (`rediumvex/hormozi-sales-cold-outreach-claude`) |
| SEO | auditoria de SEO do site inteiro | Claude SEO (`AgriciDaniel/claude-seo`) |
| SEO | aparecer no ChatGPT e no Perplexity | GEO-SEO (`zubair-trabzada/geo-seo-claude`) |
| SEO | palavras-chave e posição grátis | Open SEO (`Ryze-AI-Agent/open-seo-mcp-skills`) |
| Marketing | copy, CRO, funil da página | Marketing Skills (`coreyhaines31/marketingskills`) |
| Marketing | tirar o cheiro de IA do texto | Humanizer (`blader/humanizer`) |
| Economia | respostas curtas, limite durando mais | Caveman (`JuliusBrussee/caveman`) |
| Economia | planejar e testar antes de codar (projeto grande) | Superpowers (`obra/superpowers`) |
| Economia | menos código pro mesmo resultado (site leve, menos tokens) | Ponytail (`DietrichGebert/ponytail`) |
| Economia | pensar antes de codar, mudança mínima, sem enfeite | Karpathy Skills (`multica-ai/andrej-karpathy-skills`) |
| Economia | mapear um projeto grande pra perguntar sem abrir tudo | Graphify (`Graphify-Labs/graphify`) |
| Código | TypeScript e fluxo de dev bem feito | Matt Pocock Skills (`mattpocock/skills`) |
| Economia | lembrar da sessão anterior | Claude-Mem (`thedotmack/claude-mem`) |

## Encaixe nas skills
- `site`, `site-de-impacto`, `mega-site`: Taste ou Impeccable + Playwright antes de entregar.
- `vender-sites`: Maps Scraper (lista) → Hormozi (oferta) → Cold Outreach (mensagem).
- SEO e copy de qualquer site: Claude SEO, GEO-SEO, Marketing Skills, Humanizer.
- Caveman junto com as regras de economia; Superpowers só em projeto grande.

Já instaladas no repo: as skills de processo do `addyosmani/agent-skills` (spec, planning, review, debugging etc.). Não reinstalar.

## Não usar
Listas de "departamentos" com repositórios trocados (ex.: "UI/UX Pro Max" apontando para `vercel/vaul`). Se o repo não bate com o nome, ignore.

## Alternativas grátis a assinaturas (procure "<nome> open source" no GitHub antes de assinar)
Notion → AppFlowy · Asana → OpenProject · Calendly → Cal.com · Intercom → Chatwoot · Loom → Cap · ElevenLabs → VoiceStudio · Wispr Flow → OpenWhispr · pesquisa de SEO → OpenSEO

## Ferramentas de vídeo e ativos (programas de computador, grátis, open source)
Não entram no site direto: servem pra produzir ativos (vídeo, sprite, partícula) e os vídeos do usuário.
| Programa | Pra quê | Repo |
|---|---|---|
| Friction | animar logo, texto e formas (exportar vídeo/sequência pro site) | `friction2d/friction` |
| Synfig Studio | personagem 2D com esqueleto (mascote andando) | `synfig/synfig` |
| OpenToonz | desenho animado 2D (versão usada pelo Studio Ghibli) | `opentoonz/opentoonz` |
| Pencil2D | cartoon quadro a quadro, simples | `pencil2d/pencil` |
| Effekseer | partículas: fogo, faísca, brilho, magia | `effekseer/Effekseer` |
| Natron | composição tipo After Effects/Nuke, tela verde | `NatronGitHub/Natron` |
| FreeMoCap | captura de movimento com câmera comum → 3D | `freemocap/freemocap` |
| OpenVDB | fumaça/fogo volumétrico de cinema (pesado; uso avançado) | `AcademySoftwareFoundation/openvdb` |
