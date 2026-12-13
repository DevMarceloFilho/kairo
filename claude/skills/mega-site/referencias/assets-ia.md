# Imagens e vídeo com IA

## Ferramentas do usuário
- **Nano Banana Pro (Gemini):** imagens do produto, cenas, versões sem fundo, logo com textura. Ele busca a foto oficial na internet antes de gerar, então pode refazer o produto real em qualidade maior; confira sempre rótulo, cor e formato contra a foto real.
- **Gemini Pro:** gerar vídeo (Veo) quando o plano liberar; senão, use o modelo de vídeo que o usuário indicar.
- **Claude Pro:** Claude Code para construir.
- **Muse:** confirmar com o usuário para que ele usa antes de incluir no fluxo.
- Alternativa de vídeo citada nos vídeos: Higgsfield (Seedance, Kling), pago por crédito. Só usar se o usuário assinar.

## Gerar pelo navegador (assinatura do usuário, sem API)
Não use a API do Gemini: ela é cobrada à parte da assinatura. O caminho é o site do Gemini, logado na conta do usuário:
1. Navegador conectado: Claude in Chrome (usa o Chrome já logado) ou o navegador do app desktop do Claude. Abra **uma aba nova** em gemini.google.com.
2. Escolha a ferramenta de imagem / modelo Pro (Nano Banana Pro). Anexe as fotos reais de referência quando houver.
3. Cole o prompt de **um** arquivo por vez (molde abaixo). Espere a imagem, confira contra a foto real.
4. Baixe pelo botão de download do Gemini e mova para `banco-de-imagens/<nome-combinado>` (Claude Code no PC: da pasta Downloads; na nuvem: peça ao usuário para anexar).
5. Repita para o próximo prompt; feche a aba no fim.

Economia: gere primeiro só a imagem principal e aprove com o usuário antes das outras. Prefira ler a página como texto (`read_page`/`find`) e tirar print só quando precisar ver a imagem.

## Molde de prompt de imagem (um por arquivo)
```
Arquivo: hero-pote.webp (1600x1600, fundo transparente)
Produto: <nome exato e versão>, idêntico à embalagem oficial (rótulo, cores, tampa).
Cena: <o que acontece>, ângulo <3/4 levemente de baixo>, luz <de estúdio lateral suave>.
Clima: <o mundo visual do BRIEF>. Paleta: <cores do DESIGN.md>.
Proibido: texto inventado, marcas d'água, mãos deformadas, mudar o rótulo.
```

## Vídeo com quadro inicial e final
1. Gere primeiro as duas imagens: o **estado antes** (pote sem mel) e o **estado depois** (pote com mel), ambas já usadas no site.
2. Peça o vídeo dizendo: "o primeiro quadro é exatamente <arquivo A>, o último quadro é exatamente <arquivo B>, câmera parada, <duração> s, sem objetos novos".
3. Revise o vídeo quadro a quadro: artefatos (vidro, colher, mão surgindo) → peça para regerar só o trecho ou corrija o prompt.
4. Converta em sequência (ver `cinema.md`, bloco 1).

Economia: quadro inicial e final bem definidos acertam o vídeo em menos tentativas. Gere primeiro a cena principal, aprove, depois as outras.

## Prévia para vender (sem gastar crédito)
Para prospecção, uma **imagem** de como o site do cliente ficaria (desktop + celular lado a lado, com logo e cores dele) converte quase tão bem quanto um site pronto e custa uma geração. Ver `vender-sites`.
