# Mascote que segue o cursor (técnica "Buddy24", vista no Lovart)

Personagem 3D estilo Pixar no herói que vira a cabeça e os olhos para onde o mouse (ou o dedo) está. Serve para quase todo nicho: barbeiro, chef, mecânico, mascote de marca, avatar do próprio dono.

## Ativos (gerar no Muse, mesma pose, mesmo enquadramento, fundo transparente ou da cor do site)
9 quadros do mesmo personagem, só a cabeça/olhar muda:
`centro, cima, cima-direita, direita, baixo-direita, baixo, baixo-esquerda, esquerda, cima-esquerda`
+ 1 quadro `piscando` (olhos fechados, olhando para frente) + 1 `respiro` (centro, ombros 1-2% mais altos).
Prompt base: "Same 3D cartoon character, Pixar-style soft render, warm lighting, identical pose, body, framing and background in every image; only the head and eyes turn to look [DIREÇÃO]. 1:1, transparent background."
Montar num atlas (sprite) para um só download.

## Comportamento
- Olhar: ângulo entre o ponteiro e o centro da CABEÇA renderizada (calcular pelo getBoundingClientRect, não pelo centro da tela) → 8 direções de 45°. Zona morta de 60px: dentro dela, olha para frente.
- Ocioso: ponteiro parado 1,5s → volta ao centro e alterna centro/respiro devagar.
- Piscar: sobrepõe o quadro piscando por 120ms a cada 3-6s (aleatório).
- Celular: segue o dedo no toque/arraste; sem toque, faz o ocioso.
- Teclado: setas mudam o olhar (acessível e divertido).
- `prefers-reduced-motion`: fica de frente, só pisca devagar. RAF pausado com aba oculta (`visibilitychange`).
- Troca de quadro instantânea (sem fade) fica mais viva; pré-carregar o atlas antes de mostrar.

## Código mínimo
```js
const dirs=['cima','cima-direita','direita','baixo-direita','baixo','baixo-esquerda','esquerda','cima-esquerda'];
function olhar(x,y){const r=cabeca.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*.4;
  const dx=x-cx,dy=y-cy; if(Math.hypot(dx,dy)<60) return mostrar('centro');
  const a=(Math.atan2(dy,dx)*180/Math.PI+90+360+22.5)%360; mostrar(dirs[Math.floor(a/45)]);}
addEventListener('pointermove',e=>{olhar(e.clientX,e.clientY);clearTimeout(t);t=setTimeout(ocioso,1500)},{passive:true});
```
Use junto com `ux-motion.md`. Ferramenta vista no vídeo: Lovart (agente de design que guarda paleta, tipografia e estilo da marca e gera o HTML).
