// node render.cjs stills t1,t2 <pasta> [--lab nome]
//                 video <saida.mp4> [--de s] [--ate s] [--lab nome]
//                 audit <de> <ate> [fps] [--lab nome]
//                 overlap <de> <ate> <fps> a:b,c:d [--lab nome]
//                 info
const path = require('path'), http = require('http'), fs = require('fs'), { spawn } = require('child_process');
const { chromium } = require('C:/Users/mob/.claude/plugins/cache/claude-animation-skills/animation-skills/1.1.0/kit/node_modules/playwright');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const file = u.startsWith('/fonts/') ? path.join(__dirname, 'fonts', u.slice(7)) : path.join(__dirname, 'web', u);
  fs.readFile(file, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
});
const buf = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
const argv = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[++i]; else pos.push(argv[i]);
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const [cmd, a, b, c, d] = pos;
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=8192'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'log') console.log('[page]', m.text().slice(0, 400)); });
  page.on('pageerror', (e) => { console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')); process.exit(1); });
  const qs = [opt.lab ? 'lab=' + opt.lab : '', opt.legenda ? 'legenda=1' : ''].filter(Boolean).join('&');
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html${qs ? '?' + qs : ''}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  if (cmd === 'info') console.log(JSON.stringify(await page.evaluate(() => ({ total: window.DURATION, ...window.INFO() })), null, 1));
  else if (cmd === 'audit') console.log(JSON.stringify(await page.evaluate(([x, y, f]) => window.audit(x, y, f), [+a, +b, +(c || 30)]), null, 1));
  else if (cmd === 'overlap') for (const r of await page.evaluate(([x, y, f, p]) => window.overlap(x, y, f, p), [+a, +b, +c, d.split(',').map((s) => s.split(':'))])) console.log(JSON.stringify(r));
  else if (cmd === 'stills') { fs.mkdirSync(b, { recursive: true }); for (const t of a.split(',').map(Number)) fs.writeFileSync(path.join(b, `t${t.toFixed(2).padStart(7, '0')}.jpg`), buf(await page.evaluate((f) => window.frameJPEG(f, 0.92), Math.round(t * 60)))); }
  else if (cmd === 'video') {
    const total = await page.evaluate(() => window.DURATION), f0 = Math.round((+(opt.de || 0)) * 60), f1 = Math.round(Math.min(total, +(opt.ate || total)) * 60), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', a], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r) => ff.on('close', r));
    for (let f = f0; f < f1; f++) { const url = await page.evaluate((f) => window.frameJPEG(f, 0.93), f); if (!ff.stdin.write(buf(url))) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); if ((await done) !== 0) throw new Error('ffmpeg'); console.log('quadros', f1 - f0, 'em', Math.round((Date.now() - t0) / 1000), 's');
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
