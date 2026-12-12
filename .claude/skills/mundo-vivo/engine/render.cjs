// node render.cjs sheet <saida.jpg> | stills t1,t2 <pasta> | video <saida.mp4>
const path = require('path'), http = require('http'), fs = require('fs'), { spawn } = require('child_process');
const { chromium } = require('C:/Users/mob/.claude/plugins/cache/claude-animation-skills/animation-skills/1.1.0/kit/node_modules/playwright');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const file = u.startsWith('/fonts/') ? path.join(__dirname, 'fonts', u.slice(7)) : path.join(__dirname, 'web', u);
  fs.readFile(file, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); r.end(d); });
});
const buf = (url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const [cmd, a, b] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
  page.on('pageerror', (e) => { console.log('[pageerror]', e.message, (e.stack || '').split('\n').slice(0, 4).join(' | ')); process.exit(1); });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?page=${cmd === 'sheet' ? 'sheet' : 'film'}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  if (cmd === 'steps') { fs.mkdirSync('out', { recursive: true }); fs.writeFileSync('out/passos.json', JSON.stringify(await page.evaluate(() => window.footfalls()))); }
  else if (cmd === 'feet') for (const x of await page.evaluate(() => window.feet())) console.log(JSON.stringify(x));
  else if (cmd === 'overlap') for (const r of await page.evaluate((f) => window.overlap(f), +(a || 30))) console.log(JSON.stringify(r));
  else if (cmd === 'sheet') fs.writeFileSync(a, buf(await page.evaluate(() => window.frameJPEG(0, 0.95))));
  else if (cmd === 'stills') { fs.mkdirSync(b, { recursive: true }); for (const t of a.split(',').map(Number)) fs.writeFileSync(path.join(b, `t${t.toFixed(2).padStart(6, '0')}.jpg`), buf(await page.evaluate((f) => window.frameJPEG(f, 0.92), Math.round(t * 60)))); }
  else {
    const total = Math.round((await page.evaluate(() => window.DURATION)) * 60), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', a], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r) => ff.on('close', r));
    for (let f = 0; f < total; f++) { const url = await page.evaluate((f) => window.frameJPEG(f, 0.93), f); if (!ff.stdin.write(buf(url))) await new Promise((r) => ff.stdin.once('drain', r)); }
    ff.stdin.end(); if ((await done) !== 0) throw new Error('ffmpeg'); console.log('quadros', total, 'em', Math.round((Date.now() - t0) / 1000), 's');
  }
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
