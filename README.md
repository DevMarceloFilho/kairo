# Kairo

Assistente focado em sites (landing pages, institucionais, lojas, portfólios) e vídeos. Antigo Jarvis.

Restaurar num PC novo: instale Git, Python e Claude Code, clone este repositório e rode:

    powershell -ExecutionPolicy Bypass -File restaurar.ps1

- `claude/`: persona (KAIRO.md), instruções, configurações, skills e scripts
- `claude/skills/kairo/`: o roteador, que escolhe as skills de cada pedido. O Arsenal externo está em `referencias/arsenal.md`
- Skills de sites: `site`, `site-de-impacto`, `mega-site`, `vender-sites`, `blindagem-site`
- `vault/`: notas e decisões
- `memorias/`: memórias por projeto (CRM Hub de Vendas, FixChat, vídeos), para consulta

Os plugins gsap-skills e animation-skills estão em `claude/settings.json` e são baixados de novo. Não há senhas nem tokens aqui: o login é refeito.
