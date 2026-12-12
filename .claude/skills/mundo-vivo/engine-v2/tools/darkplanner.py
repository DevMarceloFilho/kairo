# Narração pelo Darkplanner (API pública de áudio). A chave fica em ~/.config/darkplanner/key (nunca no projeto).
# Uso: python darkplanner.py <voice_id> <saida_dir> [velocidade]
# Junta as falas do roteiro com pausas SSML, gera UM áudio, espera ficar pronto e baixa (áudio + legendas, se vierem).
import sys, os, re, json, time, urllib.request, urllib.error, zipfile, io
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY = open(os.path.expanduser('~/.config/darkplanner/key')).read().strip()
BASE = 'https://app.darkplanner.com.br/api/v1/audio'
VOICE, OUT = sys.argv[1], sys.argv[2]
SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
GAP = '<break time="1.2s"/>'

def call(method, path, body=None, raw=False):
    req = urllib.request.Request(BASE + path, method=method, headers={'X-API-Key': KEY, 'Content-Type': 'application/json', 'User-Agent': 'roteiro-cli/1.0'}, data=json.dumps(body).encode() if body else None)
    for tent in range(6):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read(); return (data, r.headers) if raw else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(int(e.headers.get('Retry-After') or 5)); continue
            raise SystemExit(f'{method} {path} -> {e.code}: {e.read()[:300]!r}')
    raise SystemExit('muitas tentativas (429)')

falas = [(m.group(1), m.group(2)) for l in open(os.path.join(ROOT, 'roteiro.md'), encoding='utf-8') if (m := re.match(r'^- \[(\d+\.\d+)\] (.+)$', l.strip()))]
text = f' {GAP} '.join(t for _, t in falas)
print('falas', len(falas), 'caracteres', len(text))
u = call('GET', '/usage'); print('uso', u)
if not u.get('can_generate'): raise SystemExit('sem cota hoje')
job = call('POST', '/generate', {'text': text, 'voice_id': VOICE, 'title': 'ultimo-dia-dos-dinossauros', 'speed': SPEED, 'subtitle_words': 8})
print('job', json.dumps(job, ensure_ascii=False)[:300])
jid = job.get('job_id') or job.get('id')
while True:
    time.sleep(5)
    st = call('GET', f'/status/{jid}'); s = str(st.get('status'))
    print('status', s, st.get('progress', ''), flush=True)
    if s in ('completed', 'done', 'success'): break
    if s in ('failed', 'error', 'cancelled'): raise SystemExit(f'falhou: {st}')
data, hd = call('GET', f'/download/{jid}', raw=True)
os.makedirs(OUT, exist_ok=True)
ct = hd.get('Content-Type', ''); open(os.path.join(OUT, 'status.json'), 'w', encoding='utf-8').write(json.dumps(st, ensure_ascii=False, indent=1))
if data[:2] == b'PK':
    zipfile.ZipFile(io.BytesIO(data)).extractall(OUT); print('zip extraído:', os.listdir(OUT))
elif data[:1] in (b'{', b'['):
    info = json.loads(data); open(os.path.join(OUT, 'download.json'), 'w', encoding='utf-8').write(json.dumps(info, ensure_ascii=False, indent=1)); print('json', json.dumps(info)[:400])
else:
    ext = '.mp3' if (b'ID3' in data[:3] or 'mpeg' in ct) else '.wav' if data[:4] == b'RIFF' else '.bin'
    open(os.path.join(OUT, 'narracao' + ext), 'wb').write(data); print('áudio', len(data), 'bytes', ct)
