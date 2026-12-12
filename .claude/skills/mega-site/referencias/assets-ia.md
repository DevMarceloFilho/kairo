# Imagens e vídeo com IA

## Ferramentas do usuário
- **Nano Banana Pro (Gemini):** imagens do produto, cenas, versões sem fundo, logo com textura. Ele busca a foto oficial na internet antes de gerar, então pode refazer o produto real em qualidade maior; confira sempre rótulo, cor e formato contra a foto real.
- **Gemini Pro:** gerar vídeo (Veo) quando o plano liberar; senão, use o modelo de vídeo que o usuário indicar.
- **Claude Pro:** Claude Code para construir.
- **Muse:** confirmar com o usuário para que ele usa antes de incluir no fluxo.
- Alternativa de vídeo citada nos vídeos: Higgsfield (Seedance, Kling), pago por crédito. Só usar se o usuário assinar.

## Gerar direto (Claude Code no PC)
`scripts/gerar_imagem.py` chama o Nano Banana pela API do Gemini, sem dependências:
```bash
python <skill>/scripts/gerar_imagem.py --testar                       # confere a chave
python <skill>/scripts/gerar_imagem.py --lote prompts.json            # gera tudo do roteiro
python <skill>/scripts/gerar_imagem.py --prompt "..." --ref produto.jpg --proporcao 16:9 --saida banco-de-imagens/hero.png
```
- Chave: `GEMINI_API_KEY` no `.env` do projeto (pegue em aistudio.google.com/apikey) e `.env` no `.gitignore`. A API é cobrada à parte da assinatura do app Gemini.
- `--modelo pro` (Nano Banana Pro, padrão, com busca no Google para achar o produto real) ou `--modelo flash` (Nano Banana 2, mais barato, para rascunho).
- Fundo transparente: peça "fundo branco liso" e recorte depois (rembg/BiRefNet), ou "fundo verde chroma" se for vídeo.
- Sessão na nuvem: a rede bloqueia a API. Entregue o `prompts.json` para o usuário gerar no app do Gemini e salvar em `banco-de-imagens/` com os nomes combinados.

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
