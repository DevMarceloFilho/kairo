# tiras de quadros consecutivos: python tiras.py nome t0 passo n [--lab x] (rodar dentro de motor/)
import sys, subprocess, shutil, glob, os
from PIL import Image, ImageDraw
nome, t0, step, n = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
d = f'out/tira-{nome}'; shutil.rmtree(d, ignore_errors=True)
ts = ','.join(f'{t0 + i * step:.4f}' for i in range(n))
subprocess.run(['node', 'render.cjs', 'stills', ts, d] + sys.argv[5:], check=True, stdout=subprocess.DEVNULL)
fs = sorted(glob.glob(d + '/t*.jpg')); W, H, C = 640, 360, 3
out = Image.new('RGB', (W * C, H * ((len(fs) + C - 1) // C)), 'white')
for i, f in enumerate(fs):
    im = Image.open(f).resize((W, H)); ImageDraw.Draw(im).text((8, 8), os.path.basename(f)[1:-4], fill='black')
    out.paste(im, (i % C * W, i // C * H))
out.save(f'out/tira-{nome}.jpg', quality=90); print(nome, len(fs))
