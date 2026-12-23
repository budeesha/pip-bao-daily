// Renders the Pip & Bao scene to video frame by frame in headless Chrome. Needs Node 22+, Chrome and ffmpeg.
// node render/render.mjs --out out.mp4 [--size 720x1280] [--fps 30] [--part 1/4] [--gl cpu|gpu] [--query aa=0] [--times 1,5,8]
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const [W, H] = arg('size', '720x1280').split('x').map(Number), FPS = +arg('fps', 30), out = arg('out', 'out.mp4');
const [part, parts] = arg('part', '1/1').split('/').map(Number), times = arg('times');
const chromePath = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
if (!chromePath) throw Error('Chrome not found. Set CHROME to its path.');
const wait = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, path.normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pip-render-'));
const glFlags = arg('gl', 'cpu') === 'gpu' ? ['--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const chrome = spawn(chromePath, ['--headless=new', ...glFlags, '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
let failed = false, ff;
try {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 120 && !(fs.existsSync(portFile) && fs.readFileSync(portFile, 'utf8').includes('\n')); i++) await wait(250);
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });
  let id = 0; const waiting = new Map(), errors = [];
  ws.onmessage = m => { m = JSON.parse(m.data); if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); waiting.get(m.id)?.(m); waiting.delete(m.id); };
  const send = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  await send('Runtime.enable');
  const t0 = Date.now();
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/pip.html?w=${W}&h=${H}&${arg('query', '')}` });
  for (;;) { await wait(200); if (errors.length) throw Error(errors.join('\n')); if (await run('!!(window.HACK&&HACK.ready)').catch(() => false)) break; if (Date.now() - t0 > 90000) throw Error('Scene did not load in 90 s'); }
  if (process.env.SHOTS) console.log(await run('HACK.shots.filter(s=>/world|photo/.test(s.kind)).map(s=>s.kind+" "+s.a.toFixed(1)+"-"+s.b.toFixed(1)).join(", ")')); console.log(`loaded in ${Date.now() - t0} ms`, JSON.stringify(await run('HACK.info()')));
  const jpeg = async t => Buffer.from((await run(`HACK.jpeg(${t})`)).split(',')[1], 'base64');
  if (times) {
    for (const t of times.split(',')) fs.writeFileSync(`${out}-${t}.jpg`, await jpeg(+t));
  } else {
    const total = Math.round(await run('HACK.duration') * FPS), a = Math.floor(total * (part - 1) / parts), b = Math.floor(total * part / parts);
    ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, e) => { ff.on('close', c => c ? e(Error('ffmpeg failed')) : r()); ff.on('error', e); });
    const t1 = Date.now();
    for (let f = a; f < b; f++) if (!ff.stdin.write(await jpeg(f / FPS))) await new Promise(r => ff.stdin.once('drain', r));
    const ms = (Date.now() - t1) / (b - a);
    ff.stdin.end(); await done;
    console.log(`RESULT part ${part}/${parts}: ${b - a} frames, ${ms.toFixed(0)} ms per frame`);
  }
} catch (e) { console.error(String(e.stack || e)); failed = true; ff?.kill(); }
chrome.kill(); server.close(); await wait(500);
try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch {}
process.exit(failed ? 1 : 0);
