// Registro para os testes automáticos: corpos, sólidos do cenário, pés e voadores, em coordenadas de mundo.
export const CHK = { on: false, rec: [], probe: null, shot: '' };
/** no teste de sobreposição por pixel, só o grupo pedido é desenhado */
export const show = (n) => !CHK.probe || CHK.probe === n;
export const scenery = () => !CHK.probe;
const push = (o) => { if (CHK.on) CHK.rec.push({ s: CHK.shot, ...o }); };
/** corpo no chão: faixa x0..x1 na raia (y do chão, em px de mundo); facing +1/-1 */
export const body = (id, x0, x1, lane, x, facing) => push({ k: 'body', id, x0: Math.min(x0, x1), x1: Math.max(x0, x1), lane, x, facing });
/** obstáculo do cenário (tronco, pedra, parede) na raia lane */
export const solid = (id, x0, x1, lane, tol = 26) => push({ k: 'solid', id, x0: Math.min(x0, x1), x1: Math.max(x0, x1), lane, tol });
/** pé: planted = apoiado no chão */
export const foot = (id, leg, x, y, planted) => push({ k: 'foot', id, leg, x, y, planted });
/** voador ou nadador: posição e para onde o corpo aponta */
export const flyer = (id, x, y, facing) => push({ k: 'fly', id, x, y, facing });
