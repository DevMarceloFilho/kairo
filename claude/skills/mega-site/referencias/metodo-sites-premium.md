# Como os sites "nível Higgsfield / Scrolltide / MotionSites" são feitos

Visto nos vídeos de referência (dez/2026). O segredo NÃO é um prompt curto e mágico. São 3 coisas juntas:

## 1. Ativos 3D/IA prontos, de alta qualidade
- O objeto do herói (milk-shake, rocha com placa solar, macarrão no garfo) é **render ou vídeo gerado por IA com fundo transparente**, não ilustração em código.
- No MotionSites os vídeos vêm em **HEVC com canal alfa** (decodificados com MP4Box/WebCodecs) para o objeto girar e se desmontar com a rolagem sobre qualquer fundo. Só toca em Mac/iOS e parte do Windows: sempre ter fallback (sequência WebP com alfa ou imagem parada).
- Regra Kairo: antes de codar, os ativos já existem e foram aprovados (imagem por cena + objeto recortado + vídeo de câmera parada). Sem ativo bom, não tem site bom.

## 2. Um prompt-especificação longo e exato (não "faça um site bonito")
Estrutura que eles colam no Claude (Opus, esforço alto):
- **Conceito em 1 frase**: "site de milk-shake onde cada sabor é uma palavra-cor; um copo 3D com gotas; o canudo despeja o próximo sabor".
- **ENTREGÁVEL**: arquivo único ou projeto, título, o que roda antes da primeira pintura, bibliotecas com versão fixa e URL, limitações conhecidas (ex.: codec).
- **Tipografia com papel e motivo**: "o logo tem a própria fonte; a fonte X é larga e só ela aguenta 365px atrás do objeto; não juntar as duas famílias".
- **Contagem exata de superfícies**: "exatamente UMA superfície preenchida (o painel de especificações) e UM botão sólido; estrutura feita só com linhas finas e espaço vazio; um segundo card ou sombra transforma isso no visual genérico que queremos evitar".
- **Ênfase única**: "uma palavra em itálico no título, e só ela".
- **Geometria compartilhada**: formas especiais (aba com canto invertido, card em degrau) num arquivo só (`shape.ts`) para a matemática não divergir.
- **Instrução "reproduza EXATAMENTE"**: medidas, cores e textos fechados; não inventar seções.
- Regra Kairo: antes de construir, escrever `PROMPT-SITE.md` nesse formato (conceito, entregável, tipografia com motivo, contagem de superfícies, ênfase, geometria, cenas com o que se move) e seguir ao pé da letra.

## 3. Um objeto que atravessa a página e se transforma
- Rosso (massa): garfo com macarrão → "balé dos ingredientes" (macarrão em espiral com camarão, mexilhão, tomate, rótulos finos) → prato pronto com "Reserve uma mesa".
- Churn (milk-shake): mesmo copo, a cor e o sabor trocam; configurador de sabores embaixo.
- Verda (energia): rocha flutuante com placa → nuvem → campo → painel solar com dados.
- Regra Kairo: o roteiro de cenas é a vida de UM objeto (montar, desmontar, transformar), e a última cena já é a ação de compra/reserva.

## Bibliotecas de prompts para referência
- Scrolltide.co (prompts + código-fonte; tags: landing, food, 3D, configurator, Lenis, React, Vite)
- MotionSites.ai (600+ prompts; ativos em vídeo com alfa; "Download from GitHub")
Usar como referência de nível e estrutura. Não copiar texto, código ou ativos pagos de terceiros.

## Lição do Site de Bairro (dez/2026, deu errado no celular)
- Vídeo 16:9 esticado no herói do desktop ficou borrado; frames de 1040px não bastam: gerar vídeo em 1920px+.
- No celular, a cena virou "imagem grande + texto embaixo", sem objeto atravessando: faltou o item 3.
- Montar e aprovar SÓ o herói no celular antes do resto.
