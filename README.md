# Jarvis

Assistente pessoal sobre o Claude Code, focado em **sites** (landing pages, institucionais, portfólios, vitrines e lojas), com skills sob demanda, memória num vault do Obsidian e regras para gastar poucos tokens.

## Usar na nuvem (Claude Code na web ou no celular)
Abra uma sessão em claude.ai/code com este repositório. O Claude Code lê sozinho:
- `CLAUDE.md` → importa a persona `.claude/JARVIS.md`
- `.claude/skills/` → as skills
- `.claude/settings.json` → os plugins (gsap-skills e animation-skills)

O vault fica em `vault/`. Para guardar notas novas de uma sessão na nuvem, peça para o Jarvis fazer commit e push.

## Usar no PC (Windows)
Instale Git, Python e Claude Code, clone este repositório e rode:

    powershell -ExecutionPolicy Bypass -File restaurar.ps1

## Estrutura
| Pasta | Conteúdo |
|---|---|
| `.claude/JARVIS.md` | Persona e regras (foco em sites, economia de tokens) |
| `.claude/skills/` | 39 skills em 4 categorias: `site`, `processo`, `video`, `jarvis` (ver `skills_index.json`) |
| `.claude/scripts/` | `update_index.py`, `sync_vault.py`, `make_canvas.py`, `install_global.py` |
| `vault/` | Notas: projetos, decisões, docs resumidas, skills |
| `memorias/fixchat/` | Referência do FixChat |
| `memorias/crm-hub-de-vendas/` | Referência do CRM Hub de Vendas (chamados, fluxos, erros) |
| `memorias/` (resto) | Memórias antigas de vídeo, só para consulta |
| `vault-historico.md` | Edições do vault feitas por script |

Skill de entrada para qualquer site: `site` (modos `site-de-impacto` e `mega-site`). Vender: `vender-sites`. 3D em WebGL: `site-3d`.

Não há senhas nem tokens aqui: o login é refeito.
