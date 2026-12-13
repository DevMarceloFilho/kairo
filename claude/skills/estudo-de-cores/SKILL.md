---
name: estudo-de-cores
description: Estudo de cores de um site ou marca. Escolhe a paleta pelo negócio (psicologia e nicho), distribui na regra 60-30-10, gera as escalas e confere contraste no claro e no escuro.
triggers: [cor, cores, paleta, estudo de cores, cor da marca, cor do botão, tema escuro, contraste, identidade visual]
---

# Estudo de cores

Entrega um estudo curto que o cliente entende e o código usa. Nada de hex aleatório.

## 1. Ler o negócio (antes de qualquer cor)
- Nicho, público, preço (popular, médio, premium), concorrentes da região.
- Cores que já existem (logo, fachada, uniforme): respeitar ou justificar a troca.
- Tema: claro, escuro ou os dois. Celular primeiro.

## 2. Escolher o clima pela psicologia (ponto de partida, não lei)
| Sensação | Família | Nichos típicos |
|---|---|---|
| confiança, segurança | azuis profundos, petróleo | finanças, saúde, advocacia, tecnologia |
| apetite, energia | vermelho, laranja, mostarda | restaurante, delivery, academia |
| natural, bem-estar | verdes, terrosos | clínica, orgânicos, pet, estética |
| luxo, exclusividade | preto, grafite, dourado, vinho | joalheria, barbearia premium, imóveis de alto padrão |
| criatividade, inovação | violeta, magenta, ciano | IA, agência, eventos |
| acolhimento | creme, pêssego, terracota | arquitetura, decoração, café, infantil |
Fuja da cor que **todos** os concorrentes usam: diferenciação vale mais que a regra.

## 3. Montar a harmonia
- **Monocromática** (um tom, várias luzes): elegante, segura.
- **Análoga** (vizinhas no círculo): calma e coesa.
- **Complementar** (opostas): o destaque salta. Ideal para o botão de ação.
- **Tríade**: só para marcas lúdicas; dose pequena.
Trabalhe em **OKLCH** (mesma luminosidade percebida entre tons) e use neutros levemente tingidos com a cor da marca, nunca cinza puro.

## 4. Distribuir na regra 60-30-10
- 60% fundo, 30% apoio (texto, cartões), 10% destaque **só** em botão e no que pede ação.
- Cores de estado separadas: sucesso, aviso, erro, sem roubar o destaque.

## 5. Gerar escalas e tokens
Para cada cor base, escala 50–950 e tokens semânticos (`--fundo`, `--superficie`, `--texto`, `--destaque`, `--destaque-hover`). Use a skill `color-palette` para gerar a escala e o CSS (Tailwind v4 ou variáveis puras).

## 6. Conferir (portão: nada sai sem isso)
- Contraste WCAG: texto ≥ 4.5:1, texto grande e ícones ≥ 3:1. Botão: texto sobre o destaque também.
- Tema escuro não é inverter: fundo não é #000, destaque perde um pouco de saturação.
- Teste de daltonismo: o botão precisa se destacar também pela luz, não só pelo matiz.
- Print do site no celular com a paleta aplicada antes de entregar.

## 7. Entregar ao cliente
Cada cor com **nome do mundo do negócio** (ex.: "Verde Dividendo"), hex, papel (60/30/10) e uma frase de por quê. Modelo e exemplos: `paletas-prontas.md`.

## Teoria a fundo
Dúvida de ciência de cor (espaços de cor, APCA, gradientes, nomes): Arsenal → `meodai/skill.color-expert` (pesado, instalar só se precisar).
