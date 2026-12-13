# Publicar o site

## Onde
| Caso | Onde | Custo |
|---|---|---|
| Site de cliente com domínio próprio, vários clientes | HostGator ou Hostinger (plano que aceite vários sites) | mensal |
| Demonstração, portfólio, prévia para venda | GitHub Pages ou Cloudflare Pages | grátis |
| Astro com rotas de servidor | Vercel ou Netlify | grátis até um limite |

GitHub Pages: envie a `main` **antes** de ativar o Pages (ativar em repositório vazio cria regra de ambiente errada). Fora de `<usuario>.github.io`, o Astro precisa de `base: "/repo"`.

## HostGator / Hostinger (cPanel) com credencial guardada
1. No painel: troque a senha do cPanel, crie (se possível) uma conta FTP só para a pasta do site e ligue o SSL do domínio.
2. Crie `deploy.env` na pasta do projeto e coloque no `.gitignore` **antes** de preencher:
```
HG_HOST=ftp.dominio.com.br
HG_USER=usuario
HG_PASS=senha
HG_DIR=/public_html/<pasta-do-site>
SITE_URL=https://dominio.com.br
```
   O usuário preenche o arquivo; o Claude nunca escreve a senha no chat, no código nem no vault.
3. Publicar (só a pasta final, `dist/` no Astro):
```bash
set -a; . ./deploy.env; set +a
lftp -u "$HG_USER","$HG_PASS" -e "set ftp:ssl-force true; set ssl:verify-certificate yes; mirror -R --delete --verbose=0 ./dist $HG_DIR; bye" "$HG_HOST"
curl -sI "$SITE_URL" | head -1
```
   Se a hospedagem der SFTP, prefira `sftp://` com chave SSH.
4. Abra o site publicado no celular e no computador e rode a conferência com fotos na URL real.

## Regras
- Primeiro deploy de cada cliente e qualquer `--delete` em pasta com outros arquivos: peça o ok do usuário.
- Vários clientes na mesma hospedagem: cada um na sua pasta ou subdomínio; nunca publique na raiz de outro.
- Depois de publicado, ajustes seguem o mesmo comando: mudou, conferiu, publicou.
