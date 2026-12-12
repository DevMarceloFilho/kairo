# Imagens e vídeo com IA

## Ferramentas do usuário
- **Nano Banana Pro (Gemini):** imagens do produto, cenas, versões sem fundo, logo com textura. Ele busca a foto oficial na internet antes de gerar, então pode refazer o produto real em qualidade maior; confira sempre rótulo, cor e formato contra a foto real.
- **Gemini Pro:** gerar vídeo (Veo) quando o plano liberar; senão, use o modelo de vídeo que o usuário indicar.
- **Claude Pro:** Claude Code para construir.
- **Muse:** confirmar com o usuário para que ele usa antes de incluir no fluxo.
- Alternativa de vídeo citada nos vídeos: Higgsfield (Seedance, Kling), pago por crédito. Só usar se o usuário assinar.

O Claude não gera imagem: ele **escreve os prompts**, o usuário gera e salva com o nome combinado em `banco-de-imagens/`, e o Claude encaixa. Se houver conector ou API configurada (chave no `.env`, nunca no código), o Claude pode chamar direto.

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
