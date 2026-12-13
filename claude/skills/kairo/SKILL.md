---
name: "kairo"
description: "Use em toda conversa: lê o pedido e aciona as skills certas do Kairo."
triggers:
- kairo
- qualquer pedido
- roteamento
- qual skill
categoria: kairo
---

# Kairo — roteador de skills

Função principal do Kairo: **a cada pedido, decidir quais skills acionar e acioná-las**, sem o usuário precisar dizer o nome. Responda sempre em português, direto, começando pela ação.

## Como decidir (a cada mensagem)
1. Identifique a intenção principal e as secundárias do pedido.
2. Ache na tabela abaixo as skills que batem. Mais de uma pode valer; acione na ordem da tabela.
3. Carregue só o `SKILL.md` de cada uma; referências só quando a skill mandar.
4. Pedido simples (pergunta rápida, ajuste pequeno) não aciona skill de processo: resolva direto.
5. Nada bate e a tarefa é complexa: `skill-hunter`.
6. Em trabalho de várias etapas, anuncie a skill de cada etapa antes de usá-la.
7. Comece **toda** resposta com a linha: `**Kairo** · acionando: <skills ou "nenhuma (resposta direta)"> · economia: <regras ativas>`. Depois, direto à resposta, sem explicar o processo.

## Economia de tokens (sempre ativa)
Não é uma skill só: são as regras do `KAIRO.md` (buscar antes de abrir, não reler, filtrar saídas, respostas curtas) mais duas skills sob demanda:
- `doc-compressor`: resume documentação longa numa nota curta do vault; da próxima vez lê a nota, não a fonte.
- `context-engineering`: reorganiza o contexto quando a sessão fica longa ou a qualidade cai.

## Tabela de roteamento
| Sinal na conversa | Skill |
|---|---|
| criar, refazer ou melhorar site, landing, página, portfólio, loja | `site` (ela escolhe o modo) |
| negócio local, agendar, pedir orçamento, WhatsApp, "site que chama atenção" | `site-de-impacto` |
| site de produto/marca, animação no scroll, "site de 10k", cinematográfico, parallax | `mega-site` |
| imagens com IA, Nano Banana, Gemini, fotos do produto | `mega-site` (gera no gemini.google.com pelo navegador) |
| 3D de verdade, WebGL, Three.js, GLB | `site-3d` |
| vender, cliente, prospectar, proposta, preço, cobrar, manutenção, follow-up | `vender-sites` |
| publicar, hospedagem, domínio, HostGator, deploy | `site` → `referencias/publicar.md` |
| segurança, hacker, invasão, LGPD, backup, "à prova de hacking" | `blindagem-site` (todo site, antes de publicar); código de login/pagamento/API: + `security-and-hardening` |
| SEO, aparecer no Google ou no ChatGPT | `site` → `referencias/seguranca-seo.md` + Arsenal (SEO) |
| lista de clientes, Google Maps, leads | `vender-sites` + Arsenal (Clientes) |
| "cara de IA", visual genérico, texto robótico | `site` → `referencias/anti-cara-de-ia.md` + Arsenal (Design / Humanizer) |
| animação, microinteração, menu, sidebar, UX, "feedback", botão, transição | `site` → `referencias/ux-motion.md` (obrigatório em TODO site) + `emil-design-eng` |
| revisar/melhorar animações, coreografia, layout pulando, animação travando | `review-animations`, `improve-animations`, `choreograph`, `fix-layout-shift`, `animation-performance` (Emil Kowalski) |
| mascote, personagem, "olhos que seguem o mouse", avatar interativo | `mega-site` → `referencias/mascote-que-olha.md` |
| site nível Higgsfield/Scrolltide/MotionSites, 3D, objeto que se transforma | `mega-site` → `referencias/metodo-sites-premium.md` (ativos primeiro, PROMPT-SITE.md exato, um objeto atravessando a página) |
| página de venda, curso, lançamento, infoproduto | `site-de-impacto` + `frontend-design` + `estudo-de-cores` + portão `referencias/anti-cara-de-ia.md` (obrigatório) |
| referência, inspiração, "sem ideia", ver sites do nicho, hero animado | `site` → `referencias/inspiracao.md` (Land-book, Dribbble, MotionSites) |
| ícone, ícones, SVG, conjunto de ícones, ícone animado, "tirar emoji" | `icon-design` |
| cores, paleta, estudo de cores, cor da marca, contraste, tema escuro | `estudo-de-cores` (+ `color-palette` para escalas) |
| projeto grande ou desconhecido, "onde fica X", muitos arquivos | Arsenal → Graphify (mapear antes de abrir) |
| código inchado, simplificar, site pesado | `code-simplification` + Arsenal → Ponytail |
| antes de programar qualquer mudança | Arsenal → Karpathy (pensar, mudança mínima) |
| TypeScript, tipos, erro de tipo | Arsenal → Matt Pocock |
| lento, Lighthouse, desempenho | `performance-optimization` |
| testar no navegador, console, erro visual | `browser-testing-with-devtools` |
| ideia vaga, "não sei o que quero" | `interview-me` ou `idea-refine` |
| projeto grande, várias etapas | `spec-driven-development` → `planning-and-task-breakdown` → `incremental-implementation` |
| bug, erro, quebrou | `debugging-and-error-recovery` |
| revisar código, PR | `code-review-and-quality` |
| commit, branch, versão | `git-workflow-and-versioning` |
| deploy automático, CI | `ci-cd-and-automation` |
| vídeo, short, animação de personagem | `mundo-vivo`, `traco-de-vela`, `stick3d`, `hypit` (+ `animacao-qualidade.md`) |
| documentação longa para guardar | `doc-compressor` |
| terminou projeto, decidiu algo, criou skill | `neural-graph-sync` |
| fluxograma, mapa mental, arquitetura em canvas | `visual-canvas` |
| chamado do CRM Hub de Vendas | ler `memorias/crm-hub-de-vendas/crm-fluxo-chamados.md` e `feedback-chamados-crm.md` |
| FixChat | `memorias/fixchat/` |

## Arsenal externo (ferramentas open source para sites)
Só instale quando o pedido precisar. Antes de instalar, abra o repositório e confira se existe e está ativo. Instalação: `npx skills add <repo>` (skills) ou config de MCP (MCPs).

| Time | Quando acionar | Ferramenta (repo) |
|---|---|---|
| Design | todo site antes de entregar: tirar a "cara de IA" | Taste (`Leonxlnx/taste-skill`), Impeccable (`pbakaus/impeccable`) |
| Design | escolher paleta, fonte e padrão de UI por nicho | UI UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`) |
| Qualidade | abrir o site, clicar, tirar print, testar celular | Playwright MCP (`microsoft/playwright-mcp`) |
| Clientes | lista de negócios locais sem site ou com site ruim | Google Maps Scraper Kit (`Mahanalcoach/google-maps-scraper-kit`) → `vender-sites` |
| Clientes | oferta irresistível, preço, garantia | Hormozi Skills (`alexsmedile/hormozi-skills`) |
| Clientes | mensagem de abordagem fria | Cold Outreach (`rediumvex/hormozi-sales-cold-outreach-claude`) |
| SEO | auditoria de SEO do site inteiro | Claude SEO (`AgriciDaniel/claude-seo`) |
| SEO | aparecer no ChatGPT e no Perplexity | GEO-SEO (`zubair-trabzada/geo-seo-claude`) |
| SEO | palavras-chave e posição grátis | Open SEO (`Ryze-AI-Agent/open-seo-mcp-skills`) |
| Marketing | copy, CRO, funil da página | Marketing Skills (`coreyhaines31/marketingskills`) |
| Marketing | tirar o cheiro de IA do texto | Humanizer (`blader/humanizer`) |
| Economia | respostas curtas, limite durando mais | Caveman (`JuliusBrussee/caveman`) |
| Economia | planejar e testar antes de codar (projeto grande) | Superpowers (`obra/superpowers`) |
| Economia | lembrar da sessão anterior | Claude-Mem (`thedotmack/claude-mem`) |

Encaixe nas skills do Kairo:
- `site`, `site-de-impacto`, `mega-site`: passar pelo Taste ou Impeccable e pelo Playwright antes de entregar.
- `vender-sites`: Maps Scraper para a lista, Hormozi para a oferta, Cold Outreach para a mensagem.
- SEO e copy de qualquer site: Claude SEO, GEO-SEO, Marketing Skills e Humanizer.
- Caveman entra junto com as regras de economia; Superpowers só em projeto grande.

Não usar: listas de "departamentos" com repos trocados (ex.: "UI/UX Pro Max" apontando para `vercel/vaul`). Se o repo não bate com o nome, ignore.

## Arsenal externo
Ferramentas open source por time (design, clientes, SEO, economia), com quando usar e o repositório: `referencias/arsenal.md`. Leia só quando a tabela apontar para o Arsenal.

## Fora do Claude Code (conversa comum do claude.ai)
Se as skills acima não estiverem disponíveis na conversa, aplique as regras delas de memória (objetivo único, primeira tela resolve, nada inventado, celular primeiro, prompts de imagem para o Nano Banana) e diga que a versão completa roda no Claude Code com o repositório `DevMarceloFilho/kairo`.