# Lê zips grandes direto do servidor (pedidos com Range): lista o conteúdo e extrai só os arquivos escolhidos.
# Uso: python remote_zip.py list            -> grava indice.tsv (parte, arquivo, tamanho)
#      python remote_zip.py get lista.txt   -> baixa os arquivos listados (parte<TAB>caminho) para ./sons
import sys, os, io, zipfile, subprocess, re
URL = 'https://downloads.sonniss.com/Sonniss.com-GDC2024-GameAudioBundle{}of9.zip'
class RangeFile(io.RawIOBase):
    def __init__(self, url):
        self.url, self.pos, self.cache = url, 0, {}
        h = subprocess.run(['curl', '-sI', url], capture_output=True, text=True).stdout
        self.size = int(re.search(r'(?i)content-length:\s*(\d+)', h).group(1))
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos
    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else self.pos + off if whence == 1 else self.size + off; return self.pos
    def _get(self, a, b):
        for _ in range(4):
            d = subprocess.run(['curl', '-s', '--max-time', '180', '-r', f'{a}-{b - 1}', self.url], capture_output=True).stdout
            if len(d) == b - a: return d
        raise IOError(f'faixa {a}-{b} veio com {len(d)} bytes')
    def read(self, n=-1):
        if n < 0: n = self.size - self.pos
        n = min(n, self.size - self.pos)
        if n <= 0: return b''
        B = 1 << 20; out = bytearray(); p = self.pos
        while len(out) < n:
            blk = p // B
            if blk not in self.cache:
                if len(self.cache) > 64: self.cache.clear()
                self.cache[blk] = self._get(blk * B, min(self.size, (blk + 1) * B))
            d = self.cache[blk][p - blk * B: p - blk * B + (n - len(out))]; out += d; p += len(d)
        self.pos = p; return bytes(out)
    def readinto(self, b): d = self.read(len(b)); b[:len(d)] = d; return len(d)
if sys.argv[1] == 'list':
    with open('indice.tsv', 'w', encoding='utf-8') as f:
        for i in range(1, 10):
            z = zipfile.ZipFile(RangeFile(URL.format(i)))
            for info in z.infolist():
                if not info.is_dir(): f.write(f'{i}\t{info.filename}\t{info.file_size}\n')
            print('parte', i, 'ok', flush=True)
else:
    os.makedirs('sons', exist_ok=True); zs = {}
    for line in open(sys.argv[2], encoding='utf-8'):
        if not line.strip(): continue
        part, name = line.rstrip('\n').split('\t')[:2]
        z = zs.setdefault(part, zipfile.ZipFile(RangeFile(URL.format(part))))
        out = os.path.join('sons', os.path.basename(name))
        if not os.path.exists(out): open(out, 'wb').write(z.read(name)); print('ok', out, flush=True)
