// reels-3d en tu computadora: node web/servidor.mjs   (solo responde a este equipo; nada sale a la red local)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { reel, abrir, SKILL, HOGAR, VIDEOS, RAIZ } from './sistema.mjs'; import { estados, instalar, entrar, MOTORES } from './motores.mjs'; import * as ds from './deepseek.mjs'; import * as T from './taller.mjs';
const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), 'publico'), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.mov': 'video/quicktime', '.m4v': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg' };
const ESTATICOS = { '/': path.join(PUB, 'index.html'), '/app.js': path.join(PUB, 'app.js'), '/estilo.css': path.join(PUB, 'estilo.css'), ...Object.fromEntries([500, 800, 900].map((n) => [`/figtree-${n}.woff2`, path.join(SKILL, `fuentes/figtree-latin-${n}-normal.woff2`)])), '/logo.svg': path.join(RAIZ, '.github/recursos/logo.svg'), '/muestra.jpg': path.join(PUB, 'muestra.jpg'), '/muestra2d.jpg': path.join(PUB, 'muestra2d.jpg') };
let PUERTO = +(process.env.PUERTO || 3210), motores = null, taller = { listo: false, pasos: [], error: null, trabajando: false }; const oyentes = new Set();
const emite = (tipo, d) => { const s = `event: ${tipo}\ndata: ${JSON.stringify(d)}\n\n`; for (const r of oyentes) r.write(s); };
T.eventos.on('cambio', (t) => emite('trabajo', t)); T.eventos.on('borrado', (id) => emite('borrado', id));
const revisar = async () => { motores = await estados(); emite('motores', motores); return motores; };

async function preparar() {
  if (taller.trabajando) return; taller = { listo: false, pasos: [], error: null, trabajando: true }; emite('taller', taller);
  try {
    if (!T.preparado()) { const r = await reel(['preparar'], { linea: (l) => { if (/^\s*[✔✘!]/.test(l)) { taller.pasos.push(l.trim()); emite('taller', taller); } } }); if (r.codigo) throw new Error(taller.pasos.filter((p) => p.startsWith('✘')).join('\n') || (r.salida + r.error).trim().slice(-400)); }
    await T.cargarAcentos(); taller = { ...taller, listo: true, trabajando: false };
  } catch (e) { taller = { ...taller, error: e.message, trabajando: false }; }
  emite('taller', taller);
}
const estado = async () => ({ taller, motores: motores || (await revisar()), acentos: T.acentos, ajustes: taller.listo ? await T.ajustes() : null, trabajos: T.lista(), subidas: T.subidas(), carpeta: VIDEOS });

const leer = (q) => new Promise((si, no) => { let t = ''; q.setEncoding('utf8'); q.on('data', (d) => { t += d; if (t.length > 200000) { no(new Error('Demasiado grande')); q.destroy(); } }); q.on('end', () => { try { si(t ? JSON.parse(t) : {}); } catch { no(new Error('Pedido mal formado')); } }); });
function manda(q, r, f, cab = {}) { // con rangos, para poder adelantar el video
  const n = fs.statSync(f).size, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''), h = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes', ...cab }; if (!n) { r.writeHead(200, h); return r.end(); }
  if (!m || (!m[1] && !m[2])) { r.writeHead(200, { ...h, 'content-length': n }); return fs.createReadStream(f).pipe(r); }
  const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a > b) { r.writeHead(416, { 'content-range': `bytes */${n}` }); return r.end(); }
  r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${n}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r);
}

async function api(q, r, u) {
  const p = u.pathname.split('/').slice(2), si = (d = { ok: true }) => { r.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(d)); };
  if (q.method === 'GET') {
    if (p[0] === 'estado') return si(await estado());
    if (p[0] === 'eventos') { r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); r.write(': hola\n\n'); oyentes.add(r); const t = setInterval(() => r.write(': sigo\n\n'), 20000); return q.on('close', () => { clearInterval(t); oyentes.delete(r); }); }
    if (p[0] === 'trabajos' && p[2]) { const t = T.dame(p[1]), f = T.archivo(t, decodeURIComponent(p[2])); return manda(q, r, f, { 'cache-control': 'no-cache', ...(u.searchParams.has('bajar') ? { 'content-disposition': `attachment; filename="${path.basename(f)}"` } : {}) }); }
    if (p[0] === 'subidas') return manda(q, r, T.subida(decodeURIComponent(p[1] || '')), { 'cache-control': 'no-cache' });
    if (p[0] === 'voz') { const v = Object.values(T.acentos).flat().find((x) => x === p[1]); if (!v) throw new Error('Esa voz no existe'); const d = path.join(HOGAR, 'muestras'), f = path.join(d, v + '.mp3'); fs.mkdirSync(d, { recursive: true }); if (!fs.existsSync(f)) { const x = await reel(['voces', '--muestra', v, f]); if (x.codigo) throw new Error('El servicio de voces no respondió. Revisa tu internet.'); } return manda(q, r, f); }
    throw Object.assign(new Error('No existe'), { codigo: 404 });
  }
  const suyo = u.searchParams.get('video'), video = suyo ? T.dame(suyo) : null;
  if (p[0] === 'subir') { await T.recibe(decodeURIComponent(p[1] || ''), q, video); return si(T.subidas()); }
  const d = await leer(q);
  if (p[0] === 'quitar') { T.quita(String(d.nombre), video); return si(T.subidas()); }
  if (p[0] === 'preparar') { preparar(); return si(); }
  if (p[0] === 'ajustes') return si(await T.ajustes(d));
  if (p[0] === 'deepseek') { const k = String(d.clave || '').trim(); if (k) { if (!/^[\x21-\x7e]{10,200}$/.test(k)) throw new Error('Eso no parece una clave de DeepSeek.'); await ds.saldo(k); } ds.guardarClave(k); return si(await revisar()); }
  if (p[0] === 'motor') { if (p[1] === 'revisar') return si(await revisar()); if (!Object.hasOwn(MOTORES, p[1]) || !MOTORES[p[1]].paquete) throw new Error('Motor desconocido'); if (p[2] === 'instalar') { await instalar(p[1]); return si(await revisar()); } if (p[2] === 'entrar') return si({ orden: entrar(p[1]) }); }
  if (p[0] === 'trabajos') {
    if (!p[1]) { if (!taller.listo) throw new Error('Espera a que termine la preparación.'); if (!(motores || (await revisar()))[d.motor]?.listo && !(await revisar())[d.motor]?.listo) throw new Error(motores[d.motor]?.detalle || 'Elige con qué motor hacerlo.'); return si(T.crear(d)); }
    const t = T.dame(p[1]), hace = { aprobar: async () => { if (d.textos) await T.editar(t, d.textos); T.aprobar(t); }, pedir: async () => { if (d.textos) await T.editar(t, d.textos); T.pedir(t, d.texto); }, continuar: () => T.continuar(t), detener: () => T.detener(t), borrar: () => T.borrar(t), carpeta: () => abrir(path.join(T.rutaDe(t), t.video ? 'salida' : '')) }[p[2]]; if (hace) { await hace(); return si(); }
  }
  throw Object.assign(new Error('No existe'), { codigo: 404 });
}

const srv = http.createServer(async (q, r) => {
  // Otra página abierta en el navegador no puede usar esta web: se exige el nombre local y, para cambiar algo, una cabecera propia.
  const casa = [`127.0.0.1:${PUERTO}`, `localhost:${PUERTO}`]; if (!casa.includes(q.headers.host) || (q.headers.origin && !casa.some((c) => q.headers.origin === 'http://' + c)) || (q.method !== 'GET' && q.headers['x-reels'] !== '1')) { r.writeHead(403); return r.end('No permitido'); }
  r.setHeader('x-content-type-options', 'nosniff'); r.setHeader('referrer-policy', 'no-referrer'); r.setHeader('content-security-policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try { const u = new URL(q.url, 'http://localhost'); if (u.pathname.startsWith('/api/')) return await api(q, r, u); const f = ESTATICOS[u.pathname]; if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('No existe'); } manda(q, r, f, { 'cache-control': 'no-cache' }); }
  catch (e) { if (r.headersSent) return r.end(); r.writeHead(e.codigo || 400, { 'content-type': 'application/json; charset=utf-8' }); r.end(JSON.stringify({ error: e.message })); }
});
const arranca = () => srv.listen(PUERTO, '127.0.0.1');
srv.on('error', async (e) => {
  if (e.code !== 'EADDRINUSE') throw e; const ya = await fetch(`http://127.0.0.1:${PUERTO}/api/estado`, { signal: AbortSignal.timeout(4000) }).then((r) => r.json()).then((j) => !!j.taller).catch(() => false);
  if (ya) { console.log(`La web ya estaba abierta: http://localhost:${PUERTO}`); if (!process.env.SIN_ABRIR) abrir(`http://localhost:${PUERTO}`); return setTimeout(() => process.exit(0), 800); } PUERTO++; arranca();
});
srv.on('listening', () => { const u = `http://localhost:${PUERTO}`; console.log(`\n  reels-3d está abierto en ${u}\n  Deja esta ventana abierta mientras lo usas. Para cerrarlo, ciérrala.\n`); if (!process.env.SIN_ABRIR) abrir(u); preparar(); revisar(); });
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { T.detenerTodo(); setTimeout(() => process.exit(0), 600); });
arranca();
