// Locomoção com pés plantados. Cada apoio é um ponto fixo no chão; só o pé no ar se move.
// O corpo segue path(t) (distância percorrida, nunca diminui). A direção (facing) é de quem desenha.
import { clamp, lerp } from './flat.js';

const smooth3 = (u) => u * u * (3 - 2 * u);

/**
 * path(t): distância em px de mundo (não decresce). legs: fases (0..1) de cada pata.
 * stride(v), duty(v): passada (px) e fração de apoio para a velocidade v (px/s).
 * Fora de [t0, t1] o animal fica parado com as patas em repouso (dx = 0).
 */
export function gaitPlan({ path, t0, t1, legs, stride, duty, maxSwing = 0.34, minSwing = 0.14, settleDur = 0.24, settleGap = 0.14, liftOf = () => 1, startRest = false }) {
  const dt = 1 / 240, N = Math.max(2, Math.ceil((t1 - t0) / dt) + 1);
  const T = new Float64Array(N), D = new Float64Array(N), SIG = new Float64Array(N), S = new Float64Array(N), DU = new Float64Array(N), V = new Float64Array(N);
  for (let i = 0; i < N; i++) { T[i] = Math.min(t1, t0 + i * dt); D[i] = path(T[i]); }
  for (let i = 0; i < N; i++) {
    V[i] = Math.abs(i ? (D[i] - D[i - 1]) / dt : (D[1] - D[0]) / dt);
    S[i] = stride(V[i]); DU[i] = duty(V[i]);
    SIG[i] = i ? SIG[i - 1] + (D[i] - D[i - 1]) / S[i] : 0;
  }
  const sigEnd = SIG[N - 1], dEnd = D[N - 1];
  // índice (fracionário) em que SIG atinge s
  const idxOfSig = (s) => { if (s <= 0) return 0; if (s >= sigEnd) return N - 1; let lo = 0, hi = N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (SIG[m] < s) lo = m; else hi = m; } const k = (s - SIG[lo]) / Math.max(1e-9, SIG[hi] - SIG[lo]); return lo + k; };
  const at = (arr, fi) => { const i = Math.floor(fi), k = fi - i; return i >= N - 1 ? arr[N - 1] : lerp(arr[i], arr[i + 1], k); };
  let tMove = t1; for (let i = 1; i < N; i++) if (D[i] - D[0] > 0.01) { tMove = T[i - 1]; break; }
  let tStop = t0; for (let i = N - 1; i > 0; i--) if (dEnd - D[i] > 0.01) { tStop = T[i + 1] ?? t1; break; }

  const plans = legs.map((o) => {
    const steps = []; // { a, b, from, to, lift }
    const f0 = ((o % 1) + 1) % 1, du0 = DU[0], S0 = S[0];
    // apoio inicial: perto do repouso, escalonado pela fase
    let plant = startRest ? 0 : clamp(S0 * (du0 / 2 - f0), -S0 * du0 / 2, S0 * du0 / 2), free = t0;
    // k-ésimo ciclo: pousa em σ = k - o, levanta em σ = k - o + duty
    let k = Math.ceil(o - 1e-9) - 1; // último pouso em σ <= 0
    let firstLift = f0 >= du0; // começa "no ar": levanta assim que andar
    for (let guard = 0; guard < 4000; guard++) {
      let sLift = k - o + du0, sLand = k + 1 - o;
      let ta;
      if (firstLift) { ta = tMove; firstLift = false; sLand = Math.max(sLand, 1e-6); if (sLand > sigEnd) break; }
      else { if (sLift <= 0) { k++; continue; } if (sLift >= sigEnd) break; ta = at(T, idxOfSig(sLift)); }
      ta = Math.max(ta, free);
      if (sLand >= sigEnd) break;
      const iL = idxOfSig(sLand), tLand = at(T, iL);
      const tb = clamp(tLand, ta + minSwing, ta + maxSwing);
      const to = at(D, iL) + at(S, iL) * at(DU, iL) / 2;
      if (to - plant > 0.5) { steps.push({ a: ta, b: tb, from: plant, to, lift: liftOf(at(V, iL)) }); plant = to; free = tb; }
      k++;
    }
    return { steps, plant, free, initial: steps.length ? steps[0].from : plant };
  });
  // parada: cada pata que não está no repouso dá um passo curto, uma de cada vez
  let tSet = Math.max(tStop, ...plans.map((p) => p.free));
  const order = plans.map((p, i) => [Math.abs(p.plant - dEnd), i]).filter(([d]) => d > 1).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) { plans[i].steps.push({ a: tSet, b: tSet + settleDur, from: plans[i].plant, to: dEnd, lift: 0.55 }); tSet += settleGap; }
  plans.forEach((p) => (p.first = p.initial));

  return {
    t0, t1, tMove, tStop, dEnd,
    /** estado em t: distância do corpo, velocidade, fase σ e pés (dx relativo ao quadril, y de 0 a 1) */
    at(t) {
      const tc = clamp(t, t0, t1), fi = (tc - t0) / dt, d = path(tc);
      const v = t < t0 || t > t1 ? 0 : at(V, Math.min(N - 1, fi)), sig = at(SIG, Math.min(N - 1, fi));
      const feet = plans.map((p) => {
        let x = p.first, y = 0;
        for (const s of p.steps) {
          if (t < s.a) break;
          if (t < s.b) { const u = (t - s.a) / (s.b - s.a); x = lerp(s.from, s.to, smooth3(u)); y = Math.sin(u * Math.PI) * s.lift; break; }
          x = s.to;
        }
        return { dx: x - d, y, planted: y === 0 };
      });
      return { d, v, sig, feet };
    },
  };
}

/** caminho com aceleração e frenagem suaves: vai de 0 a dist entre ta e tb */
export function easedPath(ta, tb, dist, acc = 0.6, dec = 0.8) {
  const T = tb - ta; acc = Math.min(acc, T / 2); dec = Math.min(dec, T / 2);
  const v = dist / (T - acc / 2 - dec / 2);
  return (t) => {
    const u = clamp(t - ta, 0, T);
    if (u < acc) return 0.5 * v * u * u / acc;
    if (u < T - dec) return v * acc / 2 + v * (u - acc);
    const r = T - u; return dist - 0.5 * v * r * r / dec;
  };
}
