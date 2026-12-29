// Motor 2D: calcomanías recortadas con borde blanco sobre fondos con profundidad.
// Coordenadas = píxeles de pantalla (1080×1920), y hacia abajo. Las figuras de pie se apoyan en su punto (x, y).
import { PALETA, limita, mezcla, suave, golpe, onda, sembrar, azar } from './nucleo.js';
import { W, H, pintaCifra, pintaPlaca } from './ui.js';
export { W, H, pintaCifra, pintaPlaca };
export const TINTA = '#15121c', TAU = Math.PI * 2, rad = (g) => (g * Math.PI) / 180;
export const F = (peso, px) => `${peso} ${px}px Figtree, sans-serif`;

// ---------- color ----------
const _rgb = new Map(); let _pc;
export function rgb(color) {
  if (!_rgb.has(color)) { _pc ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); _pc.clearRect(0, 0, 1, 1); _pc.fillStyle = '#f0f'; _pc.fillStyle = color; _pc.fillRect(0, 0, 1, 1); _rgb.set(color, [..._pc.getImageData(0, 0, 1, 1).data].slice(0, 3)); }
  return _rgb.get(color);
}
/** Aclara (k>0) u oscurece (k<0) un color; k de -1 a 1 */
export const tono = (color, k) => { const c = rgb(color), m = k > 0 ? [255, 255, 255] : [18, 12, 34], q = Math.abs(k); return `rgb(${c.map((v, i) => Math.round(v + (m[i] - v) * q)).join(',')})`; };
export const alfa = (color, a) => `rgba(${rgb(color).join(',')},${a})`;
export const claro = (color) => { const c = rgb(color); return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 150; };
/** Degradado recto entre dos puntos. paradas: colores repartidos por igual */
export const grad = (c, x0, y0, x1, y1, ...cs) => { const g = c.createLinearGradient(x0, y0, x1, y1); cs.forEach((v, i) => g.addColorStop(cs.length > 1 ? i / (cs.length - 1) : 0, v)); return g; };
export const gradR = (c, x, y, r, ...cs) => { const g = c.createRadialGradient(x, y, 0, x, y, r); cs.forEach((v, i) => g.addColorStop(i / (cs.length - 1), v)); return g; };

// ---------- trazos cómodos: todos rellenan con volumen suave ----------
const _relleno = (c, color, x0, y0, x1, y1, op) => { c.fillStyle = typeof color !== 'string' ? color : op.plano ? color : grad(c, x0, y0, x1, y1, tono(color, 0.14), color, tono(color, -0.16)); c.fill(); if (op.borde) { c.strokeStyle = op.borde; c.lineWidth = op.grosor ?? 5; c.lineJoin = 'round'; c.stroke(); } };
/** Óvalo centrado en x,y. op: { rot, plano, borde, grosor } */
export function ovalo(c, x, y, rx, ry, color, op = {}) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rad(op.rot || 0), 0, TAU); _relleno(c, color, x - rx, y - ry, x + rx * 0.6, y + ry, op); }
/** Caja: x,y = esquina de arriba a la izquierda. r = redondeo (número o lista de 4) */
export function caja(c, x, y, w, h, color, r = 0, op = {}) { c.beginPath(); c.roundRect(x, y, w, h, r); _relleno(c, color, x, y, x + w * 0.7, y + h, op); }
/** Polígono [[x,y],...]; con op.curva pasa suave por los puntos */
export function poli(c, pts, color, op = {}) {
  const n = pts.length; c.beginPath();
  if (op.curva) { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) c.quadraticCurveTo(...pts[i], ...m(pts[i], pts[(i + 1) % n])); } else pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.closePath(); const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]); _relleno(c, color, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), op);
}
/** Línea por puntos; curva=true la suaviza */
export function linea(c, pts, color, g = 8, op = {}) {
  c.beginPath(); c.moveTo(...pts[0]);
  if (op.curva && pts.length > 2) { for (let i = 1; i < pts.length - 1; i++) { const f = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(...pts[i], ...f); } } else pts.slice(1).forEach((p) => c.lineTo(...p));
  c.strokeStyle = color; c.lineWidth = g; c.lineCap = op.punta ?? 'round'; c.lineJoin = 'round'; c.stroke();
}
/** Miembro con volumen (brazos, patas, tubos): borde oscuro + color */
export function tubo(c, pts, color, g, op = {}) { linea(c, pts, tono(color, claro(color) ? -0.24 : -0.45), g, op); linea(c, pts, color, g * 0.88, op); c.save(); c.translate(-g * 0.1, -g * 0.04); c.globalAlpha *= 0.5; linea(c, pts, tono(color, 0.16), g * 0.4, op); c.restore(); }
/** Texto centrado. op: { peso, max, borde, grosor, alinear } */
export function texto(c, s, x, y, tam, color = '#fff', op = {}) { c.font = F(op.peso ?? 900, tam); c.textAlign = op.alinear ?? 'center'; c.textBaseline = 'middle'; c.save(); c.translate(x, y); if (op.rot) c.rotate(rad(op.rot)); if (op.max) { const k = Math.min(1, op.max / c.measureText(s).width); c.scale(k, k); } if (op.borde) { c.strokeStyle = op.borde; c.lineWidth = op.grosor ?? tam * 0.2; c.lineJoin = 'round'; c.strokeText(s, 0, 0); } c.fillStyle = color; c.fillText(s, 0, 0); c.restore(); }
/** Texto en arco (camisetas, letreros). arco>0 sube por el centro */
export function textoArco(c, s, x, y, tam, color, ancho, arco = 0.12, borde) { c.font = F(900, tam); const w = c.measureText(s).width, k = Math.min(1, ancho / w); c.textAlign = 'center'; c.textBaseline = 'middle'; let cx = -w / 2; for (const l of s) { const a = c.measureText(l).width, u = (cx + a / 2) / (w / 2 || 1); c.save(); c.translate(x + (cx + a / 2) * k, y + u * u * arco * ancho * 0.5); c.rotate(u * arco); c.scale(k, k); if (borde) { c.strokeStyle = borde; c.lineWidth = tam * 0.16; c.lineJoin = 'round'; c.strokeText(l, 0, 0); } c.fillStyle = color; c.fillText(l, 0, 0); c.restore(); cx += a; } }
/** Resplandor; no cuenta para el borde blanco */
export function brillo(c, x, y, r, color = '#ffd27a', f = 0.6) { if (f <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gradR(c, x, y, r, alfa(color, f), alfa(color, f * 0.35), alfa(color, 0)); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
/** Llama que se mueve; la base queda en x,y */
export function llama(c, x, y, h, t = 0, fase = 0) { const q = onda(t, 2.6, fase) * 0.09 * h; for (const [k, col] of [[1, '#ff8a1f'], [0.72, '#ffc62e'], [0.4, '#fff3b8']]) { const a = h * k, w = a * 0.3; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - w * 1.5, y - a * 0.15, x - w * 0.7, y - a * 0.6, x + q * k, y - a); c.bezierCurveTo(x + w * 0.7, y - a * 0.6, x + w * 1.5, y - a * 0.15, x, y); c.fillStyle = col; c.fill(); } }

// ---------- fotos y clips de la persona (carpeta medios/) ----------
const _med = new Map(); export const pendientes = new Set(); export const clips = {};
export function recurso(url) {
  if (_med.has(url)) return _med.get(url); _med.set(url, null);
  const p = (url.endsWith('.json') ? fetch(url).then((r) => { if (!r.ok) throw 0; return r.json(); }) : (async () => { const i = new Image(); i.src = url; await i.decode(); return i; })()).then((v) => _med.set(url, v)).catch(() => { throw new Error(`no pude abrir ${url.replace('/proyecto/', '')}. Revisa que el archivo exista en la carpeta medios/`); }).finally(() => pendientes.delete(p));
  pendientes.add(p); return null;
}
/** Imagen lista para dibujar (o null mientras carga). Un clip de video necesita el segundo t */
export function medio(nombre, t = 0) {
  if (!/\.(mp4|mov|webm|m4v)$/i.test(nombre)) return recurso('/proyecto/medios/' + encodeURIComponent(nombre));
  const k = clips[nombre]; if (!k) throw new Error(`no encuentro el clip medios/${nombre}`);
  const n = Math.floor(limita(t, 0, k.dur - 1 / 30) * 30) + 1; const im = recurso(`/proyecto/build/clips/${k.dir}/${String(Math.min(n, k.n)).padStart(5, '0')}.jpg`);
  if (_med.size > 400) for (const u of _med.keys()) if (u.includes('/clips/') && _med.get(u) && _med.get(u) !== im) { _med.delete(u); if (_med.size < 300) break; } // no guardar el clip entero en memoria
  return im;
}
/** Dibuja una foto o clip llenando la caja, sin deformar */
export function encaja(c, im, x, y, w, h, op = {}) { if (!im) { c.fillStyle = '#0c0a14'; c.fillRect(x, y, w, h); return; } const e = Math.max(w / im.width, h / im.height) * (op.zoom ?? 1), a = w / e, b = h / e, fx = op.foco?.[0] ?? 0.5, fy = op.foco?.[1] ?? 0.5; c.drawImage(im, (im.width - a) * fx, (im.height - b) * fy, a, b, x, y, w, h); }

// ---------- calcomanía: primero la silueta en blanco y más gruesa, luego el dibujo ----------
const _silBlanca = new WeakMap();
function blanca(im, color) { if (!_silBlanca.has(im)) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, k.width, k.height); _silBlanca.set(im, k); } return _silBlanca.get(im); }
function silueta(c, b, color) {
  const vale = () => c.globalAlpha > 0.55 && c.globalCompositeOperation === 'source-over', g = () => { const m = c.getTransform(); return (2 * b) / (Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1); };
  const con = (f) => { if (!vale()) return; c.save(); c.globalAlpha = 1; c.setLineDash([]); c.fillStyle = c.strokeStyle = color; c.lineJoin = 'round'; f(); c.restore(); };
  const met = {
    fill: (...a) => con(() => { c.fill(...a); c.lineWidth = g(); a[0] instanceof Path2D ? c.stroke(a[0]) : c.stroke(); }),
    stroke: (...a) => { const lw = c.lineWidth, tap = c.lineCap; con(() => { c.lineWidth = lw + g(); c.lineCap = tap; c.stroke(...a); }); },
    fillRect: (x, y, w, h) => con(() => { c.fillRect(x, y, w, h); c.lineWidth = g(); c.strokeRect(x, y, w, h); }),
    strokeRect: (...a) => { const lw = c.lineWidth; con(() => { c.lineWidth = lw + g(); c.strokeRect(...a); }); },
    fillText: (...a) => con(() => { c.lineWidth = g(); c.strokeText(...a); c.fillText(...a); }),
    strokeText: (...a) => { const lw = c.lineWidth; con(() => { c.lineWidth = lw + g(); c.strokeText(...a); }); },
    drawImage: (im, ...a) => con(() => { const s = blanca(im, color), r = g() / 2; for (let i = 0; i < 20; i++) { c.save(); c.translate(Math.cos((i / 20) * TAU) * r, Math.sin((i / 20) * TAU) * r); c.drawImage(s, ...a); c.restore(); } }),
  };
  const nada = new Set(['fillStyle', 'strokeStyle', 'shadowColor', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter']);
  return new Proxy(c, { get: (o, k) => (k === 'esSilueta' ? true : met[k] ?? (typeof o[k] === 'function' ? o[k].bind(o) : o[k])), set: (o, k, v) => { if (!nada.has(k)) o[k] = v; return true; } });
}

/** Todo lo que se pone en escena. Propiedades que puedes cambiar en cada cuadro: x, y, esc, ex (−1 = espejo), rot (grados), alfa, salto (px hacia arriba, la sombra se queda), visible */
export class Figura {
  constructor(dibuja, op = {}) { this.dibuja = dibuja; this.hijos = []; Object.assign(this, { x: 0, y: 0, esc: 1, ex: 1, ey: 1, rot: 0, alfa: 1, salto: 0, visible: true, z: 0, prof: 1, borde: 9, colorBorde: '#fff', sombra: 0, t0: 0 }, op); }
  /** Pega otra figura encima, en coordenadas de esta */
  con(...f) { this.hijos.push(...f); return this; }
  en(x, y) { this.x = x; this.y = y; return this; }
  _dentro(c, t) { c.save(); c.translate(this.x, this.y - this.salto); if (this.rot) c.rotate(rad(this.rot)); c.scale(this.esc * this.ex || 1e-4, this.esc * this.ey || 1e-4); this._pinta(c, t); c.restore(); }
  _pinta(c, t) { for (const h of this.hijos) if (h.z < 0 && h.visible) h._dentro(c, t); this.dibuja?.(c, t, this); for (const h of this.hijos) if (h.z >= 0 && h.visible) h._dentro(c, t); }
  pinta(c, t) {
    if (!this.visible || this.alfa <= 0.004 || !this.esc) return;
    if (this.sombra) { const k = 1 / (1 + Math.max(0, this.salto) / 260); c.save(); c.globalAlpha *= 0.3 * this.alfa * k; c.fillStyle = '#07040f'; c.beginPath(); c.ellipse(this.x, this.y + 4, this.sombra * this.esc * k, this.sombra * this.esc * 0.16 * k, 0, 0, TAU); c.fill(); c.restore(); }
    if (this.alfa < 0.996) { const m = c.getTransform(), k = capa(), q = k.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.setTransform(m); this._completa(q, t); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= this.alfa; c.drawImage(k, 0, 0); c.restore(); } else this._completa(c, t);
  }
  _completa(c, t) { if (this.borde > 0) { c.save(); this._dentro(silueta(c, this.borde, this.colorBorde), t); c.restore(); } this._dentro(c, t); }
}
let _capa; const capa = () => { if (!_capa) { _capa = document.createElement('canvas'); _capa.width = W; _capa.height = H; } return _capa; };
/** Figura propia: figura((c, t) => {...}, { x, y, esc, sombra, borde }) */
export const figura = (dibuja, op) => new Figura(dibuja, op);
/** Varias figuras con un solo borde alrededor */
export const grupo = (op, ...hijos) => new Figura(null, op).con(...hijos);

// ---------- fondos por capas ----------
const M = 260; // margen dibujado fuera de pantalla para poder mover la cámara
export class Capa { constructor(dibuja, prof = 1, viva = false) { this.dibuja = dibuja; this.prof = prof; this.viva = viva; }
  pinta(c, t) { if (this.viva) { c.save(); this.dibuja(c, t); c.restore(); return; } if (!this.k) { this.k = document.createElement('canvas'); this.k.width = W + 2 * M; this.k.height = H + 2 * M; const q = this.k.getContext('2d'); q.translate(M, M); this.dibuja(q, 0); } c.drawImage(this.k, -M, -M); } }


export function buscaPalabra(d, palabra, n = 1) {
  const N = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%]/g, ''); let k = 0;
  for (const w of d.palabras) if (N(w.p) === N(palabra) && ++k === n) return w.ini - d.ini;
  throw new Error(`Escena '${d.id}': no se dice '${palabra}' (aparición ${n}). Palabras: ${d.palabras.map((w) => w.p).join(' ')}`);
}
export class Escena2D {
  constructor(d) { this.d = d; this.dur = d.fin - d.ini; this.figuras = []; this.capas = []; this.cam = { x: W / 2, y: H / 2, zoom: 1, giro: 0 }; this.luces = null; }
  /** Fondo por nombre (ver referencias/2d.md) o función propia (c, t) => {...} */
  fondo(n = 'noche', op = {}) { if (typeof n === 'function') { this.capas = [new Capa(n, op.prof ?? 1, op.viva ?? true)]; return this; } const f = FONDOS[n]; if (!f) throw new Error(`fondo '${n}' no existe. Hay: ${Object.keys(FONDOS).join(', ')}`); this.capas = f(op).filter(Boolean); return this; }
  /** Oscurece y tiñe el fondo para que resalte lo de adelante: atenua(0.5, '#120c22') */
  atenua(k = 0.45, color = '#0a0618') { this._ate = [k, color]; return this; }
  pon(...o) { for (const f of o) { if (!(f instanceof Figura)) throw new Error(`Escena '${this.d.id}': e.pon() recibe figuras (D.persona, D.figura...)`); this.figuras.push(f); } return o[0]; }
  cuando(p, n) { return buscaPalabra(this.d, p, n); }
  /** Cámara por tomas: camara(t, [[0, { x: 540, y: 960, zoom: 1 }], [e.dur, { zoom: 1.15 }]]). x,y = punto del dibujo que queda en el centro */
  camara(t, ks) { let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const base = { x: W / 2, y: H / 2, zoom: 1, giro: 0 }, a = { ...base, ...ks[i][1] }, j = Math.min(i + 1, ks.length - 1), b = { ...base, ...ks[j][1] }, k = i === j ? 1 : suave(t, ks[i][0], ks[j][0]); for (const q in base) this.cam[q] = mezcla(a[q], b[q], k); }
  /** Temblor tras un golpe; f en píxeles */
  tiembla(t, t0, f = 16) { this._tem = Math.max(this._tem || 0, golpe(t, t0, 0.35) * f); }
  /** Punto del dibujo (o figura) → píxeles de pantalla. Llámalo después de e.camara() */
  aPantalla(o, dy = 0) { const [x, y] = Array.isArray(o) ? o : [o.x, o.y - o.salto]; return [W / 2 + (x - this.cam.x) * this.cam.zoom, H / 2 + (y + dy - this.cam.y) * this.cam.zoom]; }
  _camara(c, prof) { const k = this.cam, z = 1 + (k.zoom - 1) * prof, m = this._tem || 0; c.translate(W / 2 + onda(this.t, 17) * m, H / 2 + onda(this.t, 23, 0.3) * m); if (k.giro) c.rotate(rad(k.giro) * prof); c.scale(z, z); c.translate(-W / 2 - (k.x - W / 2) * prof, -H / 2 - (k.y - H / 2) * prof); }
  cuadro(t, c, ui) {
    this._tem = 0; this.t = t; const cola = []; const grab = new Proxy(ui, { get: (o, p) => (typeof o[p] === 'function' && p !== 'alfa' ? (...a) => { cola.push([p, a]); } : o[p]) });
    const antes = []; this.act?.(t, new Proxy(grab, { get: (o, p) => (p === 'detras' ? (f) => antes.push(f) : o[p]) }));
    c.save(); c.fillStyle = '#0a0618'; c.fillRect(0, 0, W, H);
    for (const k of this.capas) { c.save(); this._camara(c, k.prof); k.pinta(c, t); c.restore(); }
    if (this._ate) { c.save(); c.globalAlpha *= this._ate[0]; c.fillStyle = this._ate[1]; c.fillRect(0, 0, W, H); c.restore(); }
    for (const f of antes) { c.save(); this._camara(c, 1); f(c, t); c.restore(); }
    for (const f of [...this.figuras].sort((a, b) => a.z - b.z)) { c.save(); this._camara(c, f.prof); f.pinta(c, t); c.restore(); }
    c.restore(); c.save(); for (const [p, a] of cola) ui[p](...a); c.restore();
  }
}
/** Azar repetible por semilla, para construir sin que cambie entre cuadros */
export const conSemilla = (s, f) => { sembrar(s); return f(azar); };
export { PALETA };
export const FONDOS = {}; // los llena fondos.js
