# Segurança, SEO e LGPD — checklist de entrega

## Segurança
- [ ] **HTTPS** ativo (SSL grátis da hospedagem ou Let's Encrypt) e redirecionamento de http → https.
- [ ] **Cabeçalhos** (Apache/HostGator/Hostinger, no `.htaccess`):
```apache
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'"
</IfModule>
Options -Indexes
```
  Ajuste a CSP a cada serviço externo usado (mapa, analytics, vídeo) e teste o site depois.
- [ ] **Nada secreto no front:** chave de API, token e senha só no servidor ou em `.env` fora do repositório (`.gitignore`).
- [ ] **Scripts externos com versão fixa** (e `integrity` quando o CDN fornecer).
- [ ] **Formulário:** validação no navegador e no servidor, campo isca (honeypot) contra robô, limite de envios, e-mail de destino fora do HTML. Sem servidor: WhatsApp com mensagem pronta ou serviço de formulário confiável.
- [ ] **Painel da hospedagem:** senha forte e verificação em duas etapas; FTP desligado se houver SFTP.
- [ ] **WordPress** só se o cliente exigir; site estático é mais rápido e tem menos porta aberta.
- [ ] **Backup** automático da hospedagem ativo, e o código no GitHub.
- [ ] Página 404 própria e nenhum arquivo de teste, `.git` ou `.env` publicado.

## SEO e ser encontrado
- [ ] `<title>` e `meta description` específicos; um `<h1>`; hierarquia de títulos correta.
- [ ] Open Graph (título, descrição, imagem 1200x630) e favicon.
- [ ] `sitemap.xml` e `robots.txt`; Google Search Console e Bing Webmaster com o sitemap enviado.
- [ ] Dados estruturados (`schema.org`): `LocalBusiness` com endereço, horário e telefone; `Product` em página de produto.
- [ ] **Perfil da Empresa no Google** criado ou atualizado, com o link do site.
- [ ] Textos com as palavras que o cliente do cliente pesquisa ("<serviço> em <bairro>").
- [ ] Imagens com `alt`, `width`/`height`, AVIF/WebP; fontes auto-hospedadas ou com `display=swap`.

## LGPD
- [ ] Página de **Política de Privacidade** com quem coleta, o quê, para quê e como pedir exclusão.
- [ ] Formulário pede só o necessário e diz para que serve.
- [ ] Analytics ou pixel de anúncio → aviso de cookies com opção de recusar.
