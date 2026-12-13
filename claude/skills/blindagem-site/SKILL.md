---
name: blindagem-site
description: Portão de segurança de todo site antes de publicar e depois, com teste automático.
triggers:
- seguranca
- segurança
- hacker
- invasao
- invasão
- blindar
- prova de hacking
- owasp
- lgpd
- vazamento
- ataque
- senha
- login
- backup
categoria: site
---

# Blindagem de site

Nenhum site é "à prova de hacking": o objetivo é **não ser o alvo fácil**, limitar o estrago se algo falhar e voltar ao ar rápido. Esta skill é o portão que **todo site** passa antes de publicar e a cada mudança grande. Código de servidor sensível (login, pagamento, upload, API): use junto `security-and-hardening`.

## 1. Qual nível (decida primeiro)
| Site | Nível | Base |
|---|---|---|
| Estático (landing, institucional, mega site, portfólio) sem formulário próprio | **B1** | itens 1, 4*, 12, 13, 14*, 15, 17, 19, 20 + cabeçalhos |
| Com formulário, newsletter, pedido por WhatsApp montado no site | **B2** | B1 + 4, 5, 6, 14 |
| Com login, painel, banco de dados, área do cliente | **B3** (≈ OWASP ASVS nível 2) | B2 + todos os 20 |
| Loja, pagamento, dados sensíveis | **B3 + pagamento terceirizado** | nunca tocar em dado de cartão; checkout do Stripe/Mercado Pago/Shopify |

*no B1, rate limit e logs ficam por conta da hospedagem/CDN (ex.: Cloudflare grátis na frente).

## 2. Os 20 requisitos mínimos (o que fazer de verdade)
1. **HTTPS** em tudo, http → https com 301, HSTS. Certificado renovando sozinho.
2. **Senhas com hash** lento e com sal: Argon2id (ou bcrypt custo ≥ 12). Nunca guardar senha, nunca MD5/SHA puro.
3. **MFA** para todo acesso administrativo (painel do site, cPanel, GitHub, domínio, e-mail). Oferecer para usuários em B3.
4. **Rate limit** em login, cadastro, recuperação de senha, formulário e API (ex.: 5 tentativas/min por IP + bloqueio progressivo). CAPTCHA leve (Turnstile) em formulário público.
5. **Validação de inputs** no servidor, por lista do que é permitido (tipo, tamanho, formato). Validação no navegador é só conforto.
6. **Sanitização/escape** na saída: HTML escapado por padrão, nunca `innerHTML` com dado do usuário, CSP bloqueando script de fora.
7. **SQL injection**: só consultas parametrizadas/ORM; nunca concatenar texto em SQL.
8. **Migrations** versionadas no Git; nunca alterar banco de produção à mão.
9. **Rollback**: todo deploy reversível (versão anterior guardada, migrations com volta, backup antes de migrar).
10. **Controle de acesso** no servidor em toda rota: negar por padrão, checar dono do recurso (IDs não adivinháveis não são proteção).
11. **Expiração de sessão**: cookie `HttpOnly; Secure; SameSite=Lax`, ociosidade 30 min no painel, logout que invalida no servidor, nova sessão após login.
12. **Secrets** fora do código: `.env` no `.gitignore`, variáveis da hospedagem, rotação se vazar; varrer o repositório (gitleaks) antes de publicar.
13. **CORS** fechado: só as origens do próprio site; nunca `*` com credenciais.
14. **Logs** de login, falhas, mudanças de permissão e erros, sem senha/token/cartão; guardados fora do servidor do site.
15. **Backups** automáticos diários, cópia fora da hospedagem, **teste de restauração** a cada mês (backup não testado não existe).
16. **Criptografia**: TLS 1.2+ no tráfego; dados sensíveis cifrados no banco; nunca inventar algoritmo próprio.
17. **Dependências** com versão travada (lockfile), `npm audit`/Dependabot, sem pacote abandonado, scripts de CDN com versão fixa e `integrity`.
18. **PMP — Princípio do Menor Privilégio**: usuário de banco só com o que precisa, FTP só da pasta do site, chave de API com escopo mínimo, ninguém usa conta admin no dia a dia.
19. **Monitoramento**: uptime (UptimeRobot grátis), aviso de certificado vencendo, alerta de erro e de muitos logins falhos.
20. **Plano de recuperação** escrito: quem avisar, como tirar do ar, trocar senhas e chaves, restaurar backup, avisar clientes (LGPD: ANPD e titulares em incidente relevante).

## 3. Cabeçalhos e configuração (todo site)
Ver `site/referencias/seguranca-seo.md` (bloco `.htaccess` com HSTS, CSP, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors, sem listagem de pastas). Também: esconder versão do servidor, página de erro sem detalhes técnicos (OWASP A10), nada de `.git`, `.env`, backup `.zip` ou `phpinfo` publicado.

## 4. Mapa OWASP Top 10:2025
A01 controle de acesso → item 10 · A02 configuração → cabeçalhos, itens 12/13 · A03 cadeia de suprimentos → 17 · A04 criptografia → 1/2/16 · A05 injeção → 5/6/7 · A06 design inseguro → modelar ameaças antes (B3) · A07 autenticação → 2/3/4/11 · A08 integridade → 9/17 (SRI, deploy assinado) · A09 logs e alertas → 14/19 · A10 tratamento de erros → mensagens genéricas, falhar fechado.

## 5. Testar (obrigatório antes de entregar)
1. **Site publicado:** `bash <skill>/scripts/checar.sh https://dominio.com.br` — HTTPS, redirecionamento, cabeçalhos, arquivos expostos, listagem de pasta, cookies, versão do servidor. Corrigir tudo que der FALHA.
2. **Código:** `npm audit --omit=dev` (ou equivalente), `gitleaks detect` se instalado, e `git grep -nE "(api[_-]?key|secret|senha|password)\s*[:=]"`.
3. **B3:** teste manual de acesso (usuário A tentando ver dado do B), força bruta no login (rate limit pega?), sessão após logout. Scanner opcional: OWASP ZAP baseline (`docker run ... zap-baseline.py -t <url>`), só no site do próprio cliente.
4. Notas externas: securityheaders.com e Mozilla Observatory (alvo: A).

## 6. Entrega
Diga o nível (B1/B2/B3), o que o `checar.sh` mostrou, o que ficou pendente e quem é responsável (ex.: MFA no cPanel é o cliente que liga). Ofereça a manutenção mensal como "monitoramento, backup testado e atualizações de segurança" (ver `vender-sites`).

## Limites
Só testar sites e sistemas do usuário ou do cliente dele, com autorização. Nada de varrer, invadir ou "testar" site de terceiros.
