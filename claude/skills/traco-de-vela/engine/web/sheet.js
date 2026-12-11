// folha de personagens para revisão
import { girl, mom, echo } from './chars.js';
import { finish } from './draw.js';
export function drawSheet(g) {
  g.fillStyle = '#c9c3bb'; g.fillRect(0, 0, 1920, 1080);
  const label = (s, x, y) => { g.fillStyle = '#231c28'; g.font = '700 30px Poppins'; g.textAlign = 'center'; g.fillText(s, x, y); };
  girl(g, 210, 300, 0.92, { fringe: 'inteira', mouth: 'smile', noBlink: true }, 0); label('antes do corte', 210, 760);
  girl(g, 560, 300, 0.92, { fringe: 'torta', mouth: 'flat', noBlink: true }, 0); label('franja torta', 560, 760);
  girl(g, 900, 300, 0.92, { fringe: 'torta', mouth: 'o', brow: -1, small: true, noBlink: true }, 0); label('susto', 900, 760);
  girl(g, 1240, 300, 0.92, { fringe: 'torta', brow: -0.8, noBlink: true, arms: [{ s: -1, elbow: [-112, 150], hand: [-104, 236] }, { s: 1, elbow: [168, 128], hand: [22, 2], ang: -1.35, size: 1.18, front: true }] }, 0); label('sem dar um pio', 1240, 760);
  mom(g, 1640, 260, 0.9, { talk: 0.55, browUp: 1, noBlink: true, arms: [{ s: -1, elbow: [-176, 190], hand: [-190, 100] }, { s: 1, elbow: [144, 190], hand: [132, 300] }] }, 0); label('a mãe', 1640, 900);
  girl(g, 330, 890, 0.5, { bust: true, mouth: 'wavy', brow: -1, noBlink: true }, 0);
  mom(g, 700, 880, 0.42, { bust: true, mouth: 'smile', noBlink: true }, 0);
  mom(g, 1020, 880, 0.42, { bust: true, mouth: 'frown', brow: -0.6, noBlink: true }, 0);
  echo(g, 1300, 880, 0.42, 0.14); label('o Eco: só a silhueta', 1300, 1050);
  finish(g, 0, { vig: 0.2 });
}
