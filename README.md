# Jarvis (backup de 2026-12-11)

Restaurar: instale Git, Python e Claude Code, clone este repositório e rode:

    powershell -ExecutionPolicy Bypass -File restaurar.ps1

- `claude/`: persona (JARVIS.md), instruções, configurações, skills e scripts
- `vault/`: notas. O vault original já não existia no PC; foi reconstruído pelo histórico das sessões
- `vault-historico.md`: edições do vault feitas por script, que podem não estar nas notas
- `memorias/`: memórias por projeto, para consulta (o restaurador não as instala)

Os plugins godot-prompter, gsap-skills e animation-skills estão em `claude/settings.json` e são baixados de novo. Não há senhas nem tokens aqui: o login é refeito.
