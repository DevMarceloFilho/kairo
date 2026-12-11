# Qualidade de animação 3D (obrigatório)

Regras pedidas pelo usuário em 2026-11-27, depois do vídeo do Davi.

## Regras
1. **Nada atravessa nada.** Braço, mão, cabelo, roupa, objeto, outro personagem, cenário e câmera.
2. **Texturas bonitas.** Tecido, pelo, madeira e palha com textura própria. Nada de cor chapada em peça grande.
3. **Tudo simétrico.** Modelar um lado e espelhar. Assimetria só se o usuário pedir.
4. **Sempre revisar e mandar prints** do estado atual, sem esperar o usuário pedir.

## Portões antes de mostrar ou renderizar
- [ ] Teste automático de atravessamento: 0 pontos (por quadro amostrado, não só na pose parada).
- [ ] Teste automático de simetria nos modelos.
- [ ] Prints de frente, 3/4, perfil e costas de cada personagem, mais um close do rosto e das mãos.
- [ ] Em animação: sequências de quadros consecutivos (tiras de movimento) e um trecho em vídeo. Foto parada não prova movimento.
- [ ] Pés no chão: medir deslizamento e flutuação dos pés apoiados, de pessoas e monstros.
- [ ] Câmera: nenhuma cabeça ou corpo colado na lente, e o assunto da cena visível.
- [ ] Dizer ao usuário o que foi medido, o que foi só olhado e o que não foi verificado.
- [ ] Antes de uma correção grande depois da entrega: dizer o custo (tempo) e perguntar.

## Erros do vídeo do Davi (não repetir)
| Erro | Como evitar |
|---|---|
| Braços atravessando o próprio corpo e os outros. O boneco não tinha colisão de braço. | Colisão no próprio rig + teste automático, antes de dirigir cenas. |
| Monstros sem pisar direito no chão. Causa provável, vista no código e não medida: a passada não acompanha o deslocamento real em várias cenas. | Passada calculada pelo movimento real; medir pé apoiado. |
| Revisão feita quase só com fotos paradas e espaçadas. | Tiras de movimento e vídeo de cada cena. |
| Personagens tapando Davi e o monstro no clímax; câmera atravessando cabeças (6:42). | Teste de câmera em todos os planos, antes do render final. |
| Mãos trocadas; rádio, bebê e desenho cobrindo rostos ou a ação. | Close de mãos e rostos no checklist. |
| Prints só quando o usuário pedia. | Mandar prints a cada etapa. |
| Comecei a anunciar um retrabalho completo sem perguntar. | Informar o custo e perguntar primeiro. |
| Estimativa de render errada (falei 30–60 min, levou cerca de 15). | Medir um trecho antes de estimar. |
