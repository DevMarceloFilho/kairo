# lista os trechos em que a tela fica mais de LIM segundos sem trocar (corte de tomada ou de ângulo)
import json, sys, subprocess
LIM = float(sys.argv[1]) if len(sys.argv) > 1 else 5.5
d = json.loads(subprocess.run(['node', 'render.cjs', 'info'], capture_output=True, text=True, encoding='utf-8').stdout)
c = sorted(set(d['cortes'] + [d['total']])); shots = d['tomadas']
longos = [(a, b) for a, b in zip(c, c[1:]) if b - a > LIM]
nome = lambda t: next((s[0] for s in shots if s[1] <= t < s[2]), '?')
print(f'{len(c) - 1} telas, média {d["total"] / (len(c) - 1):.1f} s; acima de {LIM} s: {len(longos)}')
for a, b in longos: print(f'  {a:7.2f} -> {b:7.2f}  ({b - a:4.1f} s)  {nome(a)}')
