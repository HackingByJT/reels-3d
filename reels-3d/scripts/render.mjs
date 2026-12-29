// Dibuja el proyecto cuadro por cuadro. Trabaja por trozos en caché: si se corta, al repetir continúa donde iba.
// node render.mjs --proyecto DIR --salida F.mp4 [--obreros N] [--limite SEG]   |   --cuadros "1.2,3.4" --destino DIR [--escala .5]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { abrir, HOGAR } from './navegador.mjs';
const A = {}; process.argv.slice(2).forEach((a, i, l) => { if (a.startsWith('--')) A[a.slice(2)] = l[i + 1]?.startsWith('--') || l[i + 1] === undefined ? true : l[i + 1]; });
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PROY = path.resolve(A.proyecto), FPS = 30, t0 = Date.now(), seg = () => (Date.now() - t0) / 1000;
const RUTAS = [['/three/', path.join(HOGAR, 'node_modules/three')], ['/motor/', path.join(SKILL, 'motor')], ['/fuentes/', path.join(SKILL, 'fuentes')], ['/proyecto/', PROY]];
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); let f; if (u === '/') f = path.join(SKILL, 'motor/index.html'); else if (u === '/config.json') f = path.join(PROY, 'build/config.json');
  else for (const [p, d] of RUTAS) if (u.startsWith(p)) { f = path.join(d, u.slice(p.length)); if (!f.startsWith(d + path.sep)) f = null; }
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}); await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const URL0 = `http://127.0.0.1:${srv.address().port}/`;

async function obrero(escala = 1) {
  const b = await abrir(), p = await b.newPage({ viewport: { width: 540, height: 960 } }), err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text() + m.location().url)) err.push(m.text()); });
  const falla = (e) => { const donde = (String(e.stack + e.message).match(/escenas\.js:\d+:\d+/) || [''])[0], d = [...new Set([e.message.split('\n    at')[0] + (donde && `  (${donde})`), ...err])].join('\n  '); return new Error(d); };
  await p.route('**/*', (r) => (/^(data|blob):/.test(r.request().url()) || r.request().url().startsWith(URL0) ? r.continue() : r.abort()));  // las escenas no salen a internet
  try { await p.goto(URL0); await p.waitForFunction(() => window.lista, null, { timeout: 30000 }); const info = await p.evaluate((e) => window.preparar({ escala: e }), escala); return { b, p, info, foto: async (t, c) => { try { const r = Buffer.from(await p.evaluate(([t, c]) => window.cuadro(t, c), [t, c]), 'base64'); if (err.length) throw new Error('error de WebGL'); return r; } catch (e) { throw falla(e); } } }; } catch (e) { await b.close(); throw falla(e); }
}
// El peso importa: hay que poder descargarlo del chat y subirlo desde el teléfono. Se queda en unos 25 MB.
const lista = (d) => (fs.existsSync(path.join(PROY, d)) ? fs.readdirSync(path.join(PROY, d)).sort() : []);
const salir = (c, m) => { if (m) console.error(m); srv.close(); process.exit(c); };

try {
  if (A.cuadros) {
    const ts = String(A.cuadros).split(',').map(Number), n = Math.min(os.cpus().length, 4, Math.ceil(ts.length / 2)); fs.mkdirSync(A.destino, { recursive: true }); let i = 0;
    await Promise.all(Array.from({ length: n }, async () => { const o = await obrero(+(A.escala || 1)); while (i < ts.length) { const k = i++; fs.writeFileSync(path.join(A.destino, `c${String(k).padStart(3, '0')}.jpg`), await o.foto(ts[k], 0.9)); } await o.b.close(); })); salir(0);
  }
  const L = JSON.parse(fs.readFileSync(path.join(PROY, 'build/linea_tiempo.json'))), total = Math.round(L.dur * FPS), T = 45, CRF = L.dur > 80 ? '25' : '22', h = crypto.createHash('sha1').update(CRF);
  for (const f of [path.join(PROY, 'escenas.js'), path.join(PROY, 'build/linea_tiempo.json'), path.join(PROY, 'build/config.json'), ...fs.readdirSync(path.join(SKILL, 'motor')).sort().map((f) => path.join(SKILL, 'motor', f)), ...lista('medios').map((f) => path.join(PROY, 'medios', f))]) h.update(fs.readFileSync(f));
  const raiz = path.join(PROY, 'build/trozos'), dir = path.join(raiz, h.digest('hex').slice(0, 12)); if (fs.existsSync(raiz)) for (const d of fs.readdirSync(raiz)) if (path.join(raiz, d) !== dir) fs.rmSync(path.join(raiz, d), { recursive: true }); fs.mkdirSync(dir, { recursive: true });
  const nom = (i) => path.join(dir, `t${String(i).padStart(4, '0')}.mp4`), todos = Array.from({ length: Math.ceil(total / T) }, (_, i) => i), cola = todos.filter((i) => !fs.existsSync(nom(i))), N = Math.max(1, Math.min(+(A.obreros || Math.max(1, os.cpus().length)), cola.length)), lim = +(A.limite || 1e9); let hechos = todos.length - cola.length; const ya = hechos;
  if (ya) console.log(`Continúo: ${ya}/${todos.length} trozos ya estaban listos`);
  if (cola.length) await Promise.all(Array.from({ length: N }, async () => {
    const o = await obrero(); let peor = 0; while (cola.length && seg() + peor < lim) {
      const i = cola.shift(), t1 = seg(), tmp = nom(i) + '.tmp.mp4', ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', CRF, '-threads', '1', '-g', '30', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', FPS, tmp], { stdio: ['pipe', 'inherit', 'inherit'] }), fin = new Promise((k, m) => { ff.on('close', (c) => (c ? m(new Error('ffmpeg falló')) : k())); ff.on('error', m); });
      for (let f = i * T; f < Math.min(total, (i + 1) * T); f++) if (!ff.stdin.write(await o.foto(f / FPS))) await new Promise((k) => ff.stdin.once('drain', k));
      ff.stdin.end(); await fin; fs.renameSync(tmp, nom(i)); hechos++; peor = Math.max(peor, seg() - t1); const v = seg() / (hechos - ya); if (hechos % 4 === 0 || hechos === todos.length) console.log(`${Math.round(hechos / todos.length * 100)}%  (faltan ~${Math.round(v * (todos.length - hechos))} s)`);
    } await o.b.close();
  }));
  if (hechos < todos.length) salir(3, `PAUSA: ${hechos}/${todos.length} trozos listos. Repite la misma orden para continuar.`);
  fs.writeFileSync(path.join(dir, 'lista.txt'), todos.map((i) => `file '${nom(i).replaceAll('\\', '/').replace(/'/g, "'\\''")}'`).join('\n'));
  await new Promise((k, m) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'lista.txt'), '-c', 'copy', A.salida], { stdio: 'inherit' }).on('close', (c) => (c ? m(new Error('no pude unir los trozos')) : k()))); console.log(`Video dibujado en ${Math.round(seg())} s`); salir(0);
} catch (e) { salir(1, 'ERROR: ' + e.message); }
