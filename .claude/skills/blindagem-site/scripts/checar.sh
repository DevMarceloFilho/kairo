#!/usr/bin/env bash
# Blindagem — checagem rápida de um site publicado (só sites seus ou do seu cliente).
# Uso: bash checar.sh https://dominio.com.br
# Sai com código 1 se houver FALHA.
set -u
URL="${1:?Uso: bash checar.sh https://dominio.com.br}"
URL="${URL%/}"
HOST="$(printf '%s' "$URL" | sed -E 's#^https?://##; s#/.*##')"
falhas=0; avisos=0
ok()    { printf '  ok     %s\n' "$1"; }
aviso() { printf '  AVISO  %s\n' "$1"; avisos=$((avisos+1)); }
falha() { printf '  FALHA  %s\n' "$1"; falhas=$((falhas+1)); }
pega()  { curl -sS -m 15 -o /dev/null -w '%{http_code}' "$@" 2>/dev/null || echo 000; }

echo "Blindagem: $URL"
H="$(curl -sS -m 20 -D - -o /dev/null "$URL" 2>/dev/null | tr -d '\r')"
[ -z "$H" ] && { echo "  Não consegui acessar $URL"; exit 1; }
tem() { printf '%s\n' "$H" | grep -qi "^$1:"; }
valor() { printf '%s\n' "$H" | grep -i "^$1:" | tail -1 | cut -d: -f2- | sed 's/^ //'; }

echo "[transporte]"
case "$URL" in
  https://*)
    cod="$(pega "http://$HOST/")"
    dest="$(curl -sS -m 15 -o /dev/null -w '%{redirect_url}' "http://$HOST/" 2>/dev/null)"
    if [[ "$cod" =~ ^30[178]$ && "$dest" == https://* ]]; then ok "http redireciona para https ($cod)"; else falha "http não redireciona para https (código $cod)"; fi
    if tem strict-transport-security; then ok "HSTS: $(valor strict-transport-security)"; else falha "sem HSTS (Strict-Transport-Security)"; fi
    exp="$(echo | timeout 15 openssl s_client -servername "$HOST" -connect "$HOST:443" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)"
    if [ -n "$exp" ]; then
      dias=$(( ( $(date -d "$exp" +%s) - $(date +%s) ) / 86400 ))
      if [ "$dias" -lt 15 ]; then falha "certificado vence em $dias dias"; else ok "certificado válido por mais $dias dias"; fi
    else aviso "não consegui ler o certificado (openssl)"; fi
    for v in tls1 tls1_1; do
      if echo | timeout 10 openssl s_client -"$v" -servername "$HOST" -connect "$HOST:443" >/dev/null 2>&1; then falha "aceita protocolo antigo $v"; fi
    done ;;
  *) aviso "endereço sem https (aceitável só em teste local)";;
esac

echo "[cabeçalhos]"
if tem content-security-policy; then
  csp="$(valor content-security-policy)"
  ok "CSP presente"
  printf '%s' "$csp" | grep -q "frame-ancestors" || tem x-frame-options || falha "sem proteção contra iframe (frame-ancestors ou X-Frame-Options)"
  printf '%s' "$csp" | grep -q "'unsafe-eval'" && aviso "CSP permite 'unsafe-eval'"
else falha "sem Content-Security-Policy"; tem x-frame-options || falha "sem X-Frame-Options"; fi
tem x-content-type-options && ok "X-Content-Type-Options" || falha "sem X-Content-Type-Options: nosniff"
tem referrer-policy && ok "Referrer-Policy" || aviso "sem Referrer-Policy"
tem permissions-policy && ok "Permissions-Policy" || aviso "sem Permissions-Policy"
acao="$(valor access-control-allow-origin)"; [ "$acao" = "*" ] && aviso "CORS aberto para qualquer origem (*)"
srv="$(valor server)$(valor x-powered-by)"
printf '%s' "$srv" | grep -qE '[0-9]+\.[0-9]+' && aviso "servidor mostra versão: $srv" || ok "servidor não mostra versão"

echo "[cookies]"
cookies="$(printf '%s\n' "$H" | grep -i '^set-cookie:')"
if [ -z "$cookies" ]; then ok "nenhum cookie na página inicial"; else
  while IFS= read -r c; do
    nome="$(printf '%s' "$c" | cut -d: -f2- | cut -d= -f1 | sed 's/^ //')"
    printf '%s' "$c" | grep -qi 'secure' || falha "cookie $nome sem Secure"
    printf '%s' "$c" | grep -qi 'httponly' || aviso "cookie $nome sem HttpOnly"
    printf '%s' "$c" | grep -qi 'samesite' || aviso "cookie $nome sem SameSite"
  done <<< "$cookies"
fi

echo "[arquivos que não podem estar públicos]"
for p in .git/HEAD .git/config .env .env.local .env.production deploy.env .htpasswd .DS_Store \
         backup.zip site.zip public_html.zip dump.sql database.sql db.sql phpinfo.php info.php \
         wp-config.php.bak composer.json package.json .vscode/settings.json server-status; do
  c="$(pega "$URL/$p")"
  if [ "$c" = "200" ]; then falha "/$p está acessível (200)"; fi
done
ok "varredura de arquivos sensíveis concluída"

echo "[listagem de pastas]"
for d in images img assets uploads wp-content/uploads js css; do
  corpo="$(curl -sS -m 10 "$URL/$d/" 2>/dev/null | head -c 2000)"
  printf '%s' "$corpo" | grep -qiE '(Index of /|Directory listing for)' && falha "listagem de pasta aberta em /$d/"
done
ok "checagem de listagem concluída"

echo "[conteúdo]"
pag="$(curl -sS -m 20 "$URL" 2>/dev/null)"
case "$URL" in https://*) printf '%s' "$pag" | grep -qE '(src|href)="http://' && aviso "conteúdo misto: recurso carregado por http://";; esac
printf '%s' "$pag" | grep -qiE '(AIza[0-9A-Za-z_-]{30,}|sk_live_[0-9a-zA-Z]{20,}|ghp_[0-9A-Za-z]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)' && falha "possível chave secreta no HTML"
semsri="$(printf '%s' "$pag" | grep -oE '<script[^>]+src="https?://[^"]+"[^>]*>' | grep -vc 'integrity=' || true)"
[ "${semsri:-0}" -gt 0 ] && aviso "$semsri script(s) externo(s) sem integrity (SRI)"
c404="$(curl -sS -m 10 "$URL/pagina-que-nao-existe-$RANDOM" 2>/dev/null | head -c 4000)"
printf '%s' "$c404" | grep -qiE '(stack trace|traceback|exception|on line [0-9]+|SQLSTATE|Warning: )' && falha "página de erro mostra detalhe técnico"

echo
echo "Resumo: $falhas falha(s), $avisos aviso(s)."
[ "$falhas" -eq 0 ] || exit 1
