// Personajes 2D. Miden ~1000 de alto en sus propias unidades; se apoyan en (x, y).
import { limita, mezcla, suave, onda, golpe } from './nucleo.js';
import { Figura, TINTA, TAU, rad, tono, alfa, claro, grad, gradR, ovalo, caja, poli, linea, tubo, texto, textoArco } from './base2d.js';

// ---------- caras: sirven para personas y para cualquier objeto ----------
// ceja: [altura, giro] · ojo: apertura 0..1 · boca: tipo
const CARAS = {
  normal: { ceja: [0, 0], ojo: 1, boca: 'media' }, feliz: { ceja: [-8, -6], ojo: 1, boca: 'sonrisa' }, risa: { ceja: [-12, -8], ojo: 0, boca: 'risa', arco: 1 },
  sorpresa: { ceja: [-24, -4], ojo: 1.16, boca: 'o', pupila: 0.72 }, susto: { ceja: [-20, 14], ojo: 1.22, boca: 'grito', pupila: 0.5 }, preocupado: { ceja: [-6, 16], ojo: 1, boca: 'ondas' },
  triste: { ceja: [0, 20], ojo: 0.72, boca: 'triste' }, bravo: { ceja: [8, -22], ojo: 0.74, boca: 'seria' }, serio: { ceja: [4, -6], ojo: 0.8, boca: 'seria' },
  dormido: { ceja: [2, 6], ojo: 0, boca: 'o', arco: -1 }, picaro: { ceja: [-10, -14], ojo: 0.72, boca: 'lado' }, duda: { ceja: [-14, 0], ojo: 0.9, boca: 'lado', una: 1 }, llanto: { ceja: [-2, 22], ojo: 0.6, boca: 'grito', lagrima: 1 }, gana: { ceja: [-14, -10], ojo: 1.05, boca: 'risa' },
};
export const EXPRESIONES = Object.keys(CARAS);
/** Ojos, cejas y boca centrados en x,y. r = tamaño (radio de la cabeza). op: { ojos:'blancos'|'tinta', trazo, mirada:[-1..1,-1..1], habla:0..1, giro } */
export function pintaCara(c, x, y, r, expr = 'normal', t = 0, op = {}) {
  const e = CARAS[expr]; if (!e) throw new Error(`cara '${expr}' no existe. Hay: ${EXPRESIONES.join(', ')}`);
  const k = r / 128, tr = op.trazo ?? TINTA, [mx, my] = op.mirada ?? [0, 0], fase = op.fase ?? 0; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  const pest = ((t * 0.31 + fase) % 1) > 0.965 ? 0.08 : 1, ab = e.ojo * (e.ojo > 0.3 ? pest : 1), ex = op.lado ? 34 : 46;
  for (const s of op.lado ? [-0.62, 1] : [-1, 1]) {
    const X = s * ex, w = op.lado && s < 0 ? 24 : 29;
    if (ab <= 0.02) { c.strokeStyle = tr; c.lineWidth = 9; c.beginPath(); c.arc(X, e.arco > 0 ? 10 : -10, 22, e.arco > 0 ? Math.PI * 1.1 : Math.PI * 0.1, e.arco > 0 ? Math.PI * 1.9 : Math.PI * 0.9); c.stroke(); } else {
      const h = 35 * Math.max(0.08, Math.min(ab, 1.25)); c.save(); c.beginPath(); c.ellipse(X, -6, w * (ab > 1 ? 1.08 : 1), h, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); if (tr === TINTA) { c.strokeStyle = tr; c.lineWidth = 5; c.stroke(); } c.clip();
      const p = 15.5 * (e.pupila ?? 1); c.fillStyle = TINTA; c.beginPath(); c.arc(X + mx * 13, -4 + my * 14, p, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X + mx * 13 - p * 0.35, -4 + my * 14 - p * 0.4, p * 0.32, 0, TAU); c.fill(); c.restore();
    }
    c.save(); c.translate(X, -56 + e.ceja[0] + (e.una && s < 0 ? 16 : 0)); c.rotate(rad(e.ceja[1] * Math.sign(s))); c.strokeStyle = op.ceja ?? tr; c.lineWidth = 11; c.beginPath(); c.moveTo(-23, 3); c.quadraticCurveTo(0, -7, 23, 3); c.stroke(); c.restore();
    if (e.lagrima) { const q = (t * 1.3 + (s > 0 ? 0.5 : 0)) % 1; c.fillStyle = '#6cc7ff'; c.beginPath(); c.ellipse(X + s * 10, 32 + q * 60, 9, 14, 0, 0, TAU); c.fill(); }
  }
  const bx = op.lado ? 14 : mx * 4, h = op.habla ?? 0, dentro = '#7a1626', len = '#f0637a'; c.translate(bx, 58); c.strokeStyle = tr; c.lineWidth = 9;
  const abierta = (w, a) => { const m = new Path2D(); m.moveTo(-w, -a * 0.35); m.quadraticCurveTo(0, -a * 0.62, w, -a * 0.35); m.bezierCurveTo(w * 0.95, a * 0.95, -w * 0.95, a * 0.95, -w, -a * 0.35); m.closePath(); c.fillStyle = dentro; c.fill(m); c.save(); c.clip(m); c.fillStyle = len; c.beginPath(); c.ellipse(0, a * 0.62, w * 0.6, a * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(-w, -a * 0.75, w * 2, a * 0.42); c.restore(); c.lineWidth = 7; c.stroke(m); };
  if (h > 0.06 && e.boca !== 'grito') abierta(26, 14 + h * 30);
  else if (e.boca === 'risa') abierta(42, 48); else if (e.boca === 'grito') { c.beginPath(); c.ellipse(0, 4, 25, 31 + onda(t, 7) * 2, 0, 0, TAU); c.fillStyle = dentro; c.fill(); c.stroke(); c.fillStyle = len; c.beginPath(); c.ellipse(0, 20, 15, 11, 0, 0, TAU); c.fill(); } else if (e.boca === 'o') { c.beginPath(); c.ellipse(0, 2, 13, 17, 0, 0, TAU); c.fillStyle = dentro; c.fill(); c.stroke(); } else {
    c.beginPath(); if (e.boca === 'sonrisa') { c.moveTo(-34, -8); c.quadraticCurveTo(0, 32, 34, -8); } else if (e.boca === 'media') { c.moveTo(-20, 0); c.quadraticCurveTo(0, 13, 20, 0); } else if (e.boca === 'triste') { c.moveTo(-27, 14); c.quadraticCurveTo(0, -18, 27, 14); } else if (e.boca === 'seria') { c.moveTo(-24, 2); c.lineTo(24, 2); } else if (e.boca === 'lado') { c.moveTo(-22, 6); c.quadraticCurveTo(10, 14, 28, -10); } else if (e.boca === 'ondas') { c.moveTo(-30, 4); c.quadraticCurveTo(-15, -10, 0, 4); c.quadraticCurveTo(15, 16, 30, 2); } c.stroke();
  }
  c.restore();
}

// ---------- poses: a dónde van manos y pies ----------
// der/izq = lado de la pantalla. codo +1 sale hacia afuera. Coordenadas del personaje: pies en 0, cadera −400, hombros −655, centro de la cabeza −850
const BASE = { mD: [150, -372], mI: [-150, -372], cD: 0, cI: 0, pD: [48, 0], pI: [-48, 0], tronco: 0, cabeza: 0, baja: 0 };
const POSES = {
  normal: {}, firme: { mD: [122, -362], mI: [-122, -362] },
  celebra: { mD: [235, -945], mI: [-235, -945], tronco: 0 }, brazosarriba: { mD: [165, -1010], mI: [-165, -1010] }, saluda: { mD: [262, -880] }, cintura: { mD: [92, -452], mI: [-92, -452] }, unacintura: { mI: [-92, -452] },
  cabeza: { mD: [128, -868], mI: [-128, -868] }, piensa: { mD: [44, -742], mI: [60, -540], cabeza: 5 }, cruzados: { mD: [-66, -590], mI: [66, -560] }, encoge: { mD: [250, -640], mI: [-250, -640], cabeza: 8 },
  senalad: { mD: [385, -690] }, senalai: { mI: [-385, -690] }, senalaarriba: { mD: [170, -1040] }, ofrece: { mD: [215, -560], mI: [-215, -560] }, muestrad: { mD: [270, -640] }, carga: { mD: [95, -560], mI: [-95, -560] }, telefono: { mD: [92, -640], cabeza: 6 }, oido: { mD: [126, -850] },
  batear: { mD: [-92, -628], mI: [-126, -668], pD: [92, 0], pI: [-92, 0], baja: 26, tronco: -5 }, swing: { mD: [235, -600], mI: [205, -640], pD: [110, 0], pI: [-92, 0], baja: 30, tronco: 7 }, lanzar: { mD: [262, -920], mI: [-190, -600], pD: [70, 0], pI: [-150, -70], tronco: -9 }, soltar: { mD: [250, -520], mI: [-120, -540], pD: [40, 0], pI: [-165, 0], tronco: 12, baja: 34 },
  pesas: { mD: [205, -990], mI: [-205, -990], pD: [84, 0], pI: [-84, 0], baja: 14 }, agachado: { baja: 205, mD: [150, -330], mI: [-150, -330], pD: [96, 0], pI: [-96, 0] }, sentado: { baja: 176, pD: [62, 0], pI: [-62, 0], mD: [96, -330], mI: [-96, -330], sentado: 1 }, reverencia: { tronco: 62, mD: [170, -120], mI: [120, -110], cabeza: 24 }, corre: { mD: [120, -560], mI: [-150, -470], tronco: 10 }, dormido: { cabeza: 18, mD: [120, -400], mI: [-120, -400] }, manejar: { mD: [205, -560], mI: [160, -540] },
};
export const NOMBRES_POSES = Object.keys(POSES);
const busca = (n) => { if (typeof n === 'object') return { ...BASE, ...(n.de ? busca(n.de) : {}), ...n }; const p = POSES[String(n).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/^senala$/, 'senalad')]; if (!p) throw new Error(`pose '${n}' no existe. Hay: ${NOMBRES_POSES.join(', ')}`); return { ...BASE, ...p }; };
const mezclaPose = (a, b, k) => { const r = {}; for (const q in a) r[q] = Array.isArray(a[q]) ? a[q].map((v, i) => mezcla(v, b[q][i], k)) : typeof a[q] === 'number' ? mezcla(a[q], b[q] ?? 0, k) : a[q]; for (const q in b) if (!(q in r)) r[q] = typeof b[q] === 'number' ? b[q] * k : b[q]; return r; };
/** Codo o rodilla entre dos puntos; si no alcanza, se estira (es caricatura) */
/** Codo: elige el lado natural (abajo y afuera) y cambia de lado sin brincar */
function codo(H, M, s, f) { const u = dobla(H, M, 152, 1), v = dobla(H, M, 152, -1); if (f) return s * f > 0 === u[0] > v[0] ? u : v; const n = (p) => p[1] + 0.8 * s * p[0], k = suave(n(u) - n(v), -50, 50); return [mezcla(v[0], u[0], k), mezcla(v[1], u[1], k)]; }
function dobla(a, b, l, s) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)); return [(a[0] + b[0]) / 2 + (-dy / d) * h * s, (a[1] + b[1]) / 2 + (dx / d) * h * s]; }

const PIELES = { tinta: '#1a1722', clara: '#f3c9a5', media: '#d79b6c', morena: '#9a6138', oscura: '#5f3a24' };
const ROPA = { color: '#3f7fe0', tipo: 'franela' };
/**
 * persona({ x, y, alto:900, vista:'frente'|'lado'|'espalda', mira:1|-1, piel:'tinta'|'clara'|'media'|'morena'|'oscura'|color,
 *   pelo:{ tipo, color } | 'corto', barba, gorra, camisa:{ tipo, color, texto, numero, tinta, rayas, mangas }, pantalon, zapatos, gafas, capa })
 */
export class Persona extends Figura {
  constructor(op = {}) {
    const { alto = 900, camisa, pelo, gorra, piel, vista, mira, ...r } = op; super(null, { sombra: 170, ...r });
    this.esc = alto / 1000; this.ex = mira === -1 ? -1 : 1; this.vista = vista ?? 'frente'; this.piel = PIELES[piel ?? 'tinta'] ?? piel; this.esTinta = !claro(this.piel) && (piel ?? 'tinta') === 'tinta';
    this.camisa = { ...ROPA, ...(typeof camisa === 'string' ? { color: camisa } : camisa) }; this.camisa.tinta ??= claro(this.camisa.color) ? '#a5182d' : '#fff'; this.pelo = pelo === null || pelo === 'calvo' ? null : { tipo: 'corto', color: this.esTinta ? '#5b3a22' : '#2a1b14', ...(typeof pelo === 'string' ? { tipo: pelo } : pelo) };
    this.gorra = gorra ? { tipo: 'gorra', color: '#a5182d', ...(typeof gorra === 'string' ? (gorra.startsWith('#') ? { color: gorra } : { tipo: gorra }) : gorra) } : null; this.pantalon ??= '#3b4a78'; this.zapatos ??= '#2a2632';
    this.pose_ = busca('normal'); this._cara = 'normal'; this.mirada = [0, 0]; this.giro = 0; this.habla = 0; this.manos = { D: [], I: [] }; this.fase = ((this.x * 13 + this.y * 7) % 97) / 97; this.vivo = op.vivo ?? 1; this.sudor = 0;
  }
  /** Pose fija: nombre o { mD:[x,y], mI:[x,y], tronco, cabeza, baja } */
  pose(n) { this.pose_ = busca(n); return this; }
  /** Poses por tiempo: poses(t, [[0,'normal'], [1.2,'celebra']], tardanza) */
  poses(t, ks, d = 0.28) { let p = busca(ks[0][1]); for (const [t0, n] of ks.slice(1)) if (t > t0) p = mezclaPose(p, busca(n), rebota(t, t0, d)); this.pose_ = p; return this; }
  /** Caras por tiempo: caras(t, [[0,'normal'], [1,'susto']]) */
  caras(t, ks) { for (const [t0, n] of ks) if (t >= t0) this._cara = n; return this; }
  cara(n) { this._cara = n; return this; }
  /** Hacia dónde mira: x −1 izquierda a 1 derecha, y −1 arriba a 1 abajo */
  mirar(x, y = 0) { this.mirada = [x * this.ex, y]; this.giro = limita(x * this.ex, -1, 1); return this; }
  /** Camina en su sitio (de lado); mueve tú la x. vel = pasos por segundo */
  camina(t, vel = 1.6, zancada = 1) { this.vista = 'lado'; const w = t * vel * Math.PI, p = (f) => [Math.sin(w + f) * 105 * zancada, -Math.max(0, Math.cos(w + f)) * 52 * zancada]; this.pose_ = { ...BASE, pD: p(0), pI: p(Math.PI), mD: [Math.sin(w + Math.PI) * 120 * zancada + 22, -410], mI: [Math.sin(w) * 120 * zancada + 22, -410], tronco: 3 * zancada, baja: Math.abs(Math.sin(w)) * 8, codoLado: 1 }; return this; }
  corre(t, vel = 3) { this.camina(t, vel, 1.5); this.pose_.tronco = 13; const w = t * vel * Math.PI; this.pose_.mD = [Math.sin(w + Math.PI) * 130 + 70, -500 - Math.cos(w) * 40]; this.pose_.mI = [Math.sin(w) * 130 + 70, -500 + Math.cos(w) * 40]; return this; }
  /** Mueve la boca mientras se dice algo: hablar(t, desde, hasta) */
  hablar(t, a = 0, b = 1e9) { this.habla = t > a && t < b ? Math.abs(onda(t, 3.7) * 0.6 + onda(t, 6.1, 0.3) * 0.4) : 0; return this; }
  /** Pone una figura en la mano: 'D' o 'I' (lado de la pantalla). op: { rot, x, y, detras } */
  enMano(l, f, op = {}) { f.borde = 0; f.sombra = 0; f.x = op.x ?? 0; f.y = op.y ?? 0; f.rot = op.rot ?? f.rot; f.detras = op.detras; this.manos[l].push(f); return f; }
  suelta(l = 'D') { this.manos[l] = []; return this; }

  _pinta(c, t) {
    const P = this.pose_, V = this.vista, lado = V === 'lado', S = this.piel, cm = this.camisa, v = this.vivo, resp = onda(t, 0.42, this.fase) * 4 * v, largas = cm.mangas ? cm.mangas === 'largas' : !['franela', 'rayas', 'polo', 'vestido'].includes(cm.tipo);
    const cad = -400 + P.baja, tr = P.tronco + onda(t, 0.23, this.fase) * 0.8 * v; const gira = (x, y) => { const a = rad(tr), dx = x, dy = y + 400; return [dx * Math.cos(a) - dy * Math.sin(a), cad + dx * Math.sin(a) + dy * Math.cos(a)]; };
    const hx = lado ? 6 : 98, HD = gira(hx, -655 - resp * 0.5), HI = gira(-hx, -655 - resp * 0.5), mano = (m) => { const cerca = m[1] < -430 || Math.abs(m[0]) > 200; return P.baja && !cerca ? [m[0], m[1] + P.baja * 0.5] : [m[0], m[1] + (cerca ? P.baja : 0)]; }, MD = mano(P.mD), MI = mano(P.mI);
    MD[1] += onda(t, 0.42, this.fase + 0.1) * 5 * v; MI[1] += onda(t, 0.42, this.fase + 0.2) * 5 * v;
    const pierna = (s, pie, osc) => { const x0 = lado ? 0 : s * 45, col = osc ? tono(this.pantalon, -0.2) : this.pantalon, cadera = [x0, cad + 8], tob = [pie[0], pie[1] - 34]; let rod = P.sentado ? [s * 74, cad + 60] : dobla(cadera, tob, 184, lado ? -1 : s * -0.5 * limita(P.baja / 40)); if (cm.tipo === 'vestido') tubo(c, [cadera, rod, tob], S, 40); else tubo(c, [cadera, rod, tob], this.corto ? S : col, 76, { punta: 'butt' }); if (this.corto && cm.tipo !== 'vestido') tubo(c, [cadera, [mezcla(cadera[0], rod[0], 0.9), mezcla(cadera[1], rod[1], 0.9)]], col, 84, { punta: 'butt' }); this._pie(c, pie[0], pie[1], s, lado, osc); };
    const brazo = (H, M, s, osc, cd) => { const cod = lado ? dobla(H, M, 152, 1) : codo(H, M, s, cd), col = osc ? tono(cm.color, -0.18) : cm.color; if (!largas) { tubo(c, [H, cod, M], osc ? tono(S, -0.15) : S, 44); tubo(c, [H, [mezcla(H[0], cod[0], 0.62), mezcla(H[1], cod[1], 0.62)]], col, 66); } else { const fin = [mezcla(M[0], cod[0], 0.12), mezcla(M[1], cod[1], 0.12)]; tubo(c, [H, cod, fin], col, 62); if (cm.punos) tubo(c, [[mezcla(fin[0], cod[0], 0.16), mezcla(fin[1], cod[1], 0.16)], fin], cm.punos, 64, { punta: 'butt' }); } return Math.atan2(M[1] - cod[1], M[0] - cod[0]); };
    const enMano = (l, M, an) => { const D = this.manos[l]; const pon = (f) => { c.save(); c.translate(...M); f._dentro(c, t); c.restore(); }; D.filter((f) => f.detras).forEach(pon); ovalo(c, M[0], M[1], 33, 33, S); D.filter((f) => !f.detras).forEach(pon); };
    if (this.capa) { const w = onda(t, 0.8) * 16; poli(c, [[HI[0] - 10, HI[1] - 26], [HD[0] + 10, HD[1] - 26], [150 + w, cad + 210], [50 + w, cad + 190], [-50 + w * 0.6, cad + 215], [-150 + w * 0.4, cad + 195]], this.capa); }
    const atras = V === 'espalda', cruz = P.mD[0] < 0 && P.mI[0] > 0;
    if (lado) enMano('I', MI, brazo(HI, MI, -1, true, 1));
    if (!lado && this.pelo?.tipo === 'largo' && !atras) this._peloAtras(c, gira);
    if (lado) { pierna(-1, P.pI, true); pierna(1, P.pD); } else { pierna(-1, P.pI); pierna(1, P.pD); }
    c.save(); c.translate(0, cad); c.rotate(rad(tr)); c.translate(0, 400); this._tronco(c, t, lado, atras, resp); c.restore();
    const [cx, cy] = gira(lado ? 8 : 0, -700 - resp), an = rad(tr * 0.55 + P.cabeza + onda(t, 0.31, this.fase) * 1.4 * v), cab = () => { c.save(); c.translate(cx, cy); c.rotate(an); this._cabeza(c, t, lado, atras); c.restore(); };
    const altos = MD[1] < -700 + P.baja || MI[1] < -700 + P.baja; if (altos || atras) { if (!lado) { enMano('I', MI, brazo(HI, MI, -1, false, P.cI)); } enMano('D', MD, brazo(HD, MD, 1, false, P.cD)); cab(); const toca = (M) => Math.abs(M[0] - cx) < 175 && Math.abs(M[1] + 150 - cy) < 175; if (!atras) { if (toca(MI)) ovalo(c, ...MI, 33, 33, S); if (toca(MD)) ovalo(c, ...MD, 33, 33, S); } } else { cab(); if (!lado) enMano('I', MI, brazo(HI, MI, -1, false, P.cI)); enMano('D', MD, brazo(HD, MD, 1, false, P.cD)); if (this.pelo?.tipo === 'largo' && !lado) this._mechones(c, cx, cy, an); }
  }
  _pie(c, x, y, s, lado, osc) { const z = osc ? tono(this.zapatos, -0.25) : this.zapatos; if (lado) { poli(c, [[x - 42, y - 44], [x + 22, y - 48], [x + 84, y - 22], [x + 86, y], [x - 44, y]], z); caja(c, x - 46, y - 10, 134, 12, claro(z) ? '#c9c4d6' : '#f4f1ea', 5, { plano: 1 }); } else { poli(c, [[x - 40, y - 46], [x + 40, y - 46], [x + 50 + s * 6, y - 8], [x + 44 + s * 6, y], [x - 44 + s * 6, y], [x - 50 + s * 6, y - 8]], z); caja(c, x - 49 + s * 6, y - 10, 98, 12, claro(z) ? '#c9c4d6' : '#f4f1ea', 6, { plano: 1 }); } }
  _tronco(c, t, lado, atras, resp) {
    const m = this.camisa, C = m.color, w = lado ? 66 : 100, b = lado ? 62 : 86, y0 = -704 - resp, os = tono(C, claro(C) ? -0.22 : -0.4); caja(c, -28, -748 - resp, 56, 80, this.piel, 10);
    const forma = () => { c.beginPath(); c.moveTo(-w + 26, y0); c.lineTo(w - 26, y0); c.quadraticCurveTo(w + 12, y0 + 6, w + 6, y0 + 62); if (m.tipo === 'vestido') { c.lineTo(b - 6, -500); c.lineTo(b + 66, -250); c.quadraticCurveTo(0, -226, -b - 66, -250); c.lineTo(-b + 6, -500); } else { const f = m.tipo === 'bata' ? -262 : -372; c.lineTo(b, f); c.quadraticCurveTo(0, f + 12, -b, f); } c.lineTo(-w - 6, y0 + 62); c.quadraticCurveTo(-w - 12, y0 + 6, -w + 26, y0); c.closePath(); };
    forma(); c.fillStyle = grad(c, -w, 0, w, 0, tono(C, -0.05), tono(C, 0.1), C, tono(C, claro(C) ? -0.2 : -0.3)); c.fill(); c.save(); forma(); c.clip();
    if (m.tipo === 'rayas' || m.rayas) { const q = m.rayas ?? '#fff'; if (m.tipo === 'jersey') for (let x = -90; x <= 90; x += 26) caja(c, x, -720, 4, 380, q, 0, { plano: 1 }); else for (let y = -690; y < -360; y += 62) caja(c, -130, y, 260, 30, q, 0, { plano: 1 }); }
    c.strokeStyle = os; c.lineWidth = 4; c.beginPath(); c.moveTo(w - 14, -640); c.lineTo(w - 22, -470); c.moveTo(-w + 14, -640); c.lineTo(-w + 22, -470); c.stroke(); c.restore();
    if (m.tipo === 'vestido') caja(c, -b + 2, -514, (b - 2) * 2, 22, tono(C, -0.35), 6);
    if (lado) { if (m.numero != null) texto(c, String(m.numero), -4, -520, 70, m.tinta, { max: 90 }); return; }
    if (atras) { if (m.texto || m.nombre) textoArco(c, m.nombre ?? m.texto, 0, -620, 42, m.tinta, 156, 0.13); if (m.numero != null) texto(c, String(m.numero), 0, -520, 116, m.tinta, { max: 150 }); if (m.tipo === 'jersey') caja(c, -86, -388, 172, 14, os, 4, { plano: 1 }); return; }
    if (m.tipo === 'jersey') { c.strokeStyle = os; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -668); c.lineTo(0, -378); c.stroke(); for (let y = -470; y < -390; y += 40) ovalo(c, 9, y, 4.5, 4.5, '#fff', { borde: os, grosor: 2, plano: 1 }); poli(c, [[-44, y0], [44, y0], [0, -662]], this.piel, { plano: 1 }); if (m.texto) textoArco(c, m.texto, 0, -590, 40, m.tinta, 168, 0.16, m.filo); if (m.numero != null) texto(c, String(m.numero), 46, -510, 62, m.tinta, { max: 66 }); caja(c, -88, -388, 176, 16, this.cinturon ?? '#1f1a29', 4); } else if (m.tipo === 'polo') { poli(c, [[-46, y0 - 6], [0, -650], [46, y0 - 6], [30, y0 - 14], [-30, y0 - 14]], tono(C, 0.25)); ovalo(c, 0, -630, 4, 4, os); } else if (m.tipo === 'traje') { poli(c, [[-40, y0], [40, y0], [0, -520]], '#f7f5f0'); poli(c, [[-11, -690], [11, -690], [18, -560], [0, -532], [-18, -560]], m.corbata ?? '#c4283f'); poli(c, [[-46, y0], [-74, -640], [-4, -512]], tono(C, 0.12), { borde: os, grosor: 3 }); poli(c, [[46, y0], [74, -640], [4, -512]], tono(C, 0.12), { borde: os, grosor: 3 }); ovalo(c, 0, -470, 6, 6, os); } else if (m.tipo === 'bata') { poli(c, [[-42, y0], [42, y0], [0, -560]], m.debajo ?? '#5aa7d6'); linea(c, [[0, -560], [0, -270]], os, 4); linea(c, [[-42, y0], [0, -560], [42, y0]], os, 5); caja(c, 24, -590, 46, 50, tono(C, -0.05), 5, { borde: os, grosor: 3 }); linea(c, [[40, -604], [40, -570]], '#2f6fd6', 6); linea(c, [[54, -604], [54, -570]], '#c4283f', 6); } else if (m.tipo === 'sudadera') { ovalo(c, 0, y0 + 8, 62, 26, tono(C, -0.25)); ovalo(c, 0, y0 + 2, 40, 18, this.piel, { plano: 1 }); linea(c, [[-16, -684], [-18, -610]], '#fff', 5); linea(c, [[16, -684], [18, -610]], '#fff', 5); poli(c, [[-50, -490], [50, -490], [66, -408], [-66, -408]], tono(C, -0.1), { borde: os, grosor: 3 }); } else if (m.tipo === 'overol') { caja(c, -56, -600, 112, 230, tono(this.pantalon, 0), 14); linea(c, [[-46, -596], [-52, -700]], this.pantalon, 18); linea(c, [[46, -596], [52, -700]], this.pantalon, 18); caja(c, -26, -570, 52, 44, tono(this.pantalon, -0.2), 6); } else { ovalo(c, 0, y0 + 2, 40, 18, this.piel, { plano: 1 }); }
    if (m.tipo !== 'jersey' && (m.texto || m.dibujo)) m.dibujo ? m.dibujo(c, t) : texto(c, m.texto, 0, -560, 44, m.tinta, { max: 150 });
  }
  _peloAtras(c, gira) { const [x, y] = gira(0, -850), K = this.pelo.color; poli(c, [[x - 134, y - 40], [x + 134, y - 40], [x + 152, y + 230], [x + 110, y + 260], [x + 84, y + 236], [x - 84, y + 236], [x - 112, y + 262], [x - 152, y + 228]], tono(K, -0.25)); }
  _mechones(c, cx, cy, an) { c.save(); c.translate(cx, cy); c.rotate(an); const K = this.pelo.color; for (const s of [-1, 1]) { poli(c, [[s * 116, -230], [s * 140, -120], [s * 146, 40], [s * 128, 92], [s * 116, 60], [s * 104, 84], [s * 98, -60], [s * 104, -160]], K); linea(c, [[s * 122, -130], [s * 124, 40]], tono(K, -0.35), 4); } c.restore(); }
  /** Dibuja la cabeza con el cuello en 0,0 y el centro en 0,−150 */
  _cabeza(c, t, lado, atras) {
    const S = this.piel, K = this.pelo?.color ?? '#333', R = 128, y = -150, p = this.pelo?.tipo, g = lado ? 30 : this.giro * 20;
    if (lado && p && ['largo', 'cola', 'mono'].includes(p)) p === 'largo' ? poli(c, [[-90, y - 90], [40, y - 60], [10, y + 60], [-40, 100], [-120, 96], [-146, y + 40]], tono(K, -0.12), { curva: 1 }) : p === 'cola' ? poli(c, [[-100, y - 40], [-190, y - 20], [-214, y + 120], [-176, y + 170], [-150, y + 60], [-96, y + 20]], K, { curva: 1 }) : ovalo(c, -110, y - 70, 52, 52, K);
    if (!lado && p === 'mono') ovalo(c, 0, y - 146, 56, 50, K); if (!lado && !atras && p === 'cola') poli(c, [[90, y - 80], [170, y - 60], [186, y + 80], [150, y + 120], [130, y + 20], [100, y]], K, { curva: 1 });
    if (p === 'afro') { for (let i = 0; i < 13; i++) { const a = Math.PI * (0.86 + (i / 12) * 1.28); ovalo(c, Math.cos(a) * 122, y - 22 + Math.sin(a) * 122, 52, 52, K); } ovalo(c, 0, y - 40, 142, 130, K, { plano: 1 }); }
    if (!lado) for (const s of [-1, 1]) ovalo(c, s * (R - 4), y + 14, 22, 28, atras ? tono(S, -0.1) : S);
    c.beginPath(); c.ellipse(0, y, R - (lado ? 4 : 0), R, 0, 0, TAU); c.fillStyle = this.esTinta ? gradR(c, -44, y - 52, 210, '#4a4657', '#1f1b29', '#0f0d16') : gradR(c, -44, y - 52, 230, tono(S, 0.22), S, tono(S, -0.22)); c.fill();
    if (lado) ovalo(c, -26, y + 14, 20, 27, S, { borde: tono(S, this.esTinta ? 0.2 : -0.25), grosor: 4 });
    if (atras) { if (p) { c.save(); c.beginPath(); c.ellipse(0, y, R + 4, R + 4, 0, 0, TAU); c.clip(); c.fillStyle = K; c.fillRect(-140, y - 140, 280, p === 'largo' ? 300 : 220); c.restore(); if (p === 'largo') { poli(c, [[-128, y - 30], [128, y - 30], [146, 96], [96, 116], [60, 96], [20, 120], [-20, 98], [-64, 120], [-104, 98], [-146, 112]], K); for (let x = -100; x <= 100; x += 40) linea(c, [[x * 0.8, y + 10], [x, 88]], tono(K, -0.3), 5); } if (p === 'cola') poli(c, [[-30, y - 20], [30, y - 20], [44, 60], [0, 100], [-44, 60]], tono(K, -0.12), { curva: 1 }); } } else {
      pintaCara(c, g, y + 8, R, this._cara, t, { trazo: this.esTinta ? '#fff' : TINTA, ceja: this.esTinta ? (this.canas ? '#d9d6e2' : '#fff') : this.canas ? '#d9d6e2' : K, mirada: this.mirada, habla: this.habla, lado, fase: this.fase });
      if (this.barba) { const B = this.barbaColor ?? K, bx = g + (lado ? 14 : 0), by = y + 66; if (this.barba === 'bigote' || this.barba === 'chivo' || this.barba === 'barba') { c.beginPath(); c.moveTo(bx, by - 26); c.bezierCurveTo(bx + 24, by - 38, bx + 54, by - 22, bx + 56, by + 4); c.quadraticCurveTo(bx + 30, by - 12, bx, by - 12); c.quadraticCurveTo(bx - 30, by - 12, bx - 56, by + 4); c.bezierCurveTo(bx - 54, by - 22, bx - 24, by - 38, bx, by - 26); c.fillStyle = B; c.fill(); } if (this.barba === 'chivo') { linea(c, [[bx - 48, by], [bx - 40, by + 30]], B, 13); linea(c, [[bx + 48, by], [bx + 40, by + 30]], B, 13); ovalo(c, bx, by + 44, 34, 20, B); } if (this.barba === 'barba') { c.beginPath(); c.moveTo(-122, y + 20); c.bezierCurveTo(-120, y + 150, -50, y + 172, 0, y + 172); c.bezierCurveTo(50, y + 172, 120, y + 150, 122, y + 20); c.quadraticCurveTo(92, y + 84, 56 + g, by + 2); c.quadraticCurveTo(g, by + 50, g - 56, by + 2); c.quadraticCurveTo(-92, y + 84, -122, y + 20); c.fillStyle = B; c.fill(); } }
      if (this.gafas) { const G = typeof this.gafas === 'string' ? this.gafas : TINTA, w = this.esTinta ? '#e9e6f2' : G; for (const s of lado ? [-0.62, 1] : [-1, 1]) { c.beginPath(); c.roundRect(g + s * (lado ? 34 : 46) - 40, y - 40, 80, 76, 26); if (this.gafas === 'sol') { c.fillStyle = '#0d0b14'; c.fill(); } c.strokeStyle = w; c.lineWidth = 9; c.stroke(); } linea(c, [[g - 8, y - 4], [g + 8, y - 4]], w, 9); }
      if (p && !['calvo', 'afro'].includes(p)) this._peloFrente(c, p, K, y, lado);
      if (this.sudor > 0) for (const [x, yy, f] of [[-104, y - 60, 0], [108, y - 40, 0.4], [92, y + 30, 0.7]]) { const q = (t * 0.9 + f) % 1; c.save(); c.globalAlpha *= this.sudor * (1 - q * 0.6); poli(c, [[x, yy - 26 + q * 34], [x + 13, yy + q * 34], [x, yy + 14 + q * 34], [x - 13, yy + q * 34]], '#69c4f5', { curva: 1 }); c.restore(); }
    }
    if (this.canas && !atras) for (const s of lado ? [-1] : [-1, 1]) { ovalo(c, s * 122, y - 8, 22, 40, '#cfcbd9'); ovalo(c, s * 112, y - 44, 22, 28, '#cfcbd9'); }
    if (this.gorra) this._gorra(c, y, lado, atras, t);
  }
  _peloFrente(c, p, K, y, lado) {
    const d = lado ? -14 : 0; if (p === 'rizos') { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + (i / 8) * 0.96); ovalo(c, d + Math.cos(a) * 108, y - 24 + Math.sin(a) * 104, 40, 40, K); } ovalo(c, d, y - 104, 70, 34, K, { plano: 1 }); return; }
    c.beginPath(); c.moveTo(-132 + d * 0.4, y + 6); c.bezierCurveTo(-146, y - 110, -70, y - 148, d, y - 146); c.bezierCurveTo(78, y - 148, lado ? 128 : 146, y - 104, lado ? 112 : 132, y - (lado ? 40 : -6));
    if (p === 'corto' || p === 'largo' || p === 'mono' || p === 'cola') { c.quadraticCurveTo(112, y - 60, 70, y - 78); c.quadraticCurveTo(10, y - 66, -30, y - 88); c.quadraticCurveTo(-96, y - 62, lado ? -70 : -112, y + 4); } else { c.quadraticCurveTo(80, y - 92, 40, y - 72); c.lineTo(20, y - 100); c.lineTo(-10, y - 66); c.lineTo(-40, y - 98); c.lineTo(-70, y - 58); c.quadraticCurveTo(-104, y - 50, -112, y + 4); } c.closePath(); c.fillStyle = grad(c, -120, y - 140, 120, y, tono(K, 0.2), K, tono(K, -0.25)); c.fill();
  }
  _gorra(c, y, lado, atras, t) {
    const q = this.gorra, C = q.color, o = tono(C, -0.4), domo = (r = 134, corte = -34) => { c.beginPath(); c.moveTo(-r, y + corte); c.bezierCurveTo(-r - 2, y - 118, -82, y - 160, 0, y - 160); c.bezierCurveTo(82, y - 160, r + 2, y - 118, r, y + corte); c.quadraticCurveTo(0, y + corte - 22, -r, y + corte); c.closePath(); c.fillStyle = gradR(c, -46, y - 116, 240, tono(C, 0.3), C, tono(C, -0.3)); c.fill(); };
    if (q.tipo === 'gorra') { domo(); c.strokeStyle = o; c.lineWidth = 4; c.beginPath(); c.moveTo(0, y - 158); c.quadraticCurveTo(-64, y - 130, -74, y - 48); c.moveTo(0, y - 158); c.quadraticCurveTo(64, y - 130, 74, y - 48); if (atras) { c.moveTo(0, y - 158); c.lineTo(0, y - 54); } c.stroke(); ovalo(c, 0, y - 160, 13, 8, C); if (lado) { c.beginPath(); c.moveTo(60, y - 52); c.quadraticCurveTo(190, y - 72, 226, y - 26); c.quadraticCurveTo(150, y - 34, 70, y - 22); c.closePath(); c.fillStyle = tono(C, -0.18); c.fill(); } else if (!atras) { c.beginPath(); c.moveTo(-126, y - 40); c.quadraticCurveTo(0, y - 92, 126, y - 40); c.quadraticCurveTo(116, y - 14, 92, y - 16); c.quadraticCurveTo(0, y - 52, -92, y - 16); c.quadraticCurveTo(-116, y - 14, -126, y - 40); c.fillStyle = grad(c, 0, y - 80, 0, y - 14, tono(C, -0.08), tono(C, -0.36)); c.fill(); } if (q.letra && !atras) texto(c, q.letra, lado ? 40 : 0, y - 104, 58, q.tinta ?? '#fff', { max: 110 }); } else if (q.tipo === 'casco') { domo(138, -26); if (!atras) { for (const s of lado ? [-0.35] : [-1, 1]) poli(c, [[s * 138 - 6, y - 40], [s * 104, y - 44], [s * 100, y + 50], [s * 122, y + 66], [s * 142 - 4, y + 40]], tono(C, -0.12)); c.beginPath(); if (lado) { c.moveTo(70, y - 48); c.quadraticCurveTo(180, y - 62, 200, y - 26); c.lineTo(80, y - 20); } else { c.moveTo(-116, y - 44); c.quadraticCurveTo(0, y - 84, 116, y - 44); c.quadraticCurveTo(60, y - 28, 0, y - 34); c.quadraticCurveTo(-60, y - 28, -116, y - 44); } c.closePath(); c.fillStyle = tono(C, -0.3); c.fill(); } if (q.letra && !atras) texto(c, q.letra, lado ? 40 : 0, y - 104, 58, q.tinta ?? '#ff8a2a', { max: 120 }); c.save(); c.globalAlpha *= 0.4; ovalo(c, -58, y - 122, 26, 12, '#fff', { rot: -32, plano: 1 }); c.restore(); } else if (q.tipo === 'obra') { domo(140, -40); caja(c, -152, y - 58, 304, 24, C, 12); caja(c, -14, y - 168, 28, 114, tono(C, 0.2), 10); } else if (q.tipo === 'sombrero') { ovalo(c, 0, y - 62, 212, 34, tono(C, -0.12)); poli(c, [[-104, y - 60], [-88, y - 176], [-30, y - 196], [0, y - 180], [30, y - 196], [88, y - 176], [104, y - 60]], C); caja(c, -103, y - 92, 206, 28, q.cinta ?? o, 4); } else if (q.tipo === 'corona') { const g = grad(c, 0, y - 230, 0, y - 90, '#fff0a8', '#ffc62e', '#e8951c'); poli(c, [[-104, y - 84], [-122, y - 206], [-58, y - 150], [0, y - 232], [58, y - 150], [122, y - 206], [104, y - 84]], g, { borde: '#b96a10', grosor: 5 }); for (const [x, h] of [[-122, 206], [0, 232], [122, 206]]) ovalo(c, x, y - h, 13, 13, '#ff4f6a'); caja(c, -102, y - 112, 204, 26, '#c4283f', 6); } else if (q.tipo === 'gorro') { domo(136, -30); caja(c, -142, y - 66, 284, 46, tono(C, 0.25), 20); ovalo(c, 0, y - 172, 32, 32, tono(C, 0.4)); } else if (q.tipo === 'graduacion') { caja(c, -92, y - 120, 184, 70, tono(C, -0.2), 12); poli(c, [[0, y - 196], [176, y - 134], [0, y - 78], [-176, y - 134]], C); linea(c, [[0, y - 136], [130, y - 112], [134 + onda(t, 0.7) * 6, y - 24]], '#ffc62e', 7); } else if (q.tipo === 'chef') { ovalo(c, -62, y - 176, 62, 56, '#fff'); ovalo(c, 62, y - 176, 62, 56, '#fff'); ovalo(c, 0, y - 200, 70, 64, '#fff'); caja(c, -100, y - 150, 200, 88, '#f3f0ea', 10); } else throw new Error(`gorra '${q.tipo}' no existe. Hay: gorra, casco, obra, sombrero, corona, gorro, graduacion, chef`);
  }
}
const rebota = (t, t0, d) => { const k = limita((t - t0) / d); if (k >= 1) return 1; const c = 1.2; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const persona = (op) => new Persona(op);

// ---------- animales (miran a la derecha; mira:-1 los voltea) ----------
class Animal extends Figura {
  constructor(op, d) { const { alto = 300, mira, ...r } = op; super(null, { sombra: d.sombra, ...d, ...r }); this.esc = alto / d.alto_; this.ex = mira === -1 ? -1 : 1; this._cara = 'normal'; this.mirada = [0, 0]; this.paso = 0; this.habla = 0; this.fase = ((this.x * 7) % 31) / 31; }
  cara(n) { this._cara = n; return this; } caras(t, ks) { for (const [a, n] of ks) if (t >= a) this._cara = n; return this; } mirar(x, y = 0) { this.mirada = [x * this.ex, y]; return this; }
  camina(t, vel = 1.8) { this.paso = 1; this.w = t * vel * Math.PI; return this; } corre(t, vel = 3.6) { this.paso = 1.6; this.w = t * vel * Math.PI; return this; } quieto() { this.paso = 0; return this; }
  ladra(k) { this.habla = k; return this; }
}
class Cuadrupedo extends Animal {
  _pinta(c, t) {
    const C = this.color, B = this.panza ?? tono(C, 0.45), w = this.w || 0, k = this.paso, gato = this.especie === 'gato', o = tono(C, -0.22), y = -190 - Math.abs(Math.sin(w)) * 10 * k, col = onda(t, k ? 3 : 1.6, this.fase) * (gato ? 14 : 22);
    const pata = (x, f, os) => { const px = x + Math.sin(w + f) * 58 * k, py = -Math.max(0, Math.cos(w + f)) * 34 * k; tubo(c, [[x, y + 30], [x + (px - x) * 0.4 + 6, y + 110], [px, py - 20]], os ? o : C, 46); ovalo(c, px + 12, py - 14, 32, 18, this.patas ?? (os ? o : C)); };
    pata(-110, 0, 1); pata(96, Math.PI, 1); linea(c, gato ? [[-150, y], [-230, y - 40], [-238 + col, y - 170], [-200 + col * 1.4, y - 226]] : [[-146, y - 20], [-206, y - 70 - col * 0.4], [-222 + col, y - 142]], C, gato ? 30 : 34, { curva: 1 });
    poli(c, [[-170, y - 46], [-60, y - 74], [120, y - 78], [160, y - 20], [130, y + 52], [-20, y + 44], [-140, y + 58], [-182, y + 10]], C, { curva: 1 }); ovalo(c, 10, y + 26, 110, 24, B, { plano: 1 }); if (this.mancha) ovalo(c, -60, y - 34, 56, 32, this.mancha, { rot: -8, plano: 1 }); pata(-134, Math.PI, 0); pata(124, 0, 0);
    c.save(); c.translate(156, y - 116 + onda(t, 0.5, this.fase) * 4); if (this.cabeza) c.rotate(rad(this.cabeza)); if (this.collar) caja(c, -62, 62, 92, 24, this.collar, 10);
    if (gato) for (const s of [-1, 1]) { poli(c, [[s * 78, -40], [s * 82, -138], [s * 18, -84]], C); poli(c, [[s * 68, -58], [s * 72, -112], [s * 34, -82]], '#f2a0ad', { plano: 1 }); }
    ovalo(c, 0, 0, 96, 88, C); if (!gato) { ovalo(c, 44, 34, 62, 44, B); poli(c, [[-46, -74], [-104, -58], [-124, 30], [-92, 62], [-58, 14]], this.oreja ?? o, { curva: 1 }); poli(c, [[52, -78], [92, -70], [106, -14], [84, 6], [60, -34]], this.oreja ?? o, { curva: 1 }); }
    const X = gato ? 6 : 16; pintaCara(c, X, gato ? -2 : -14, 84, this._cara, t, { mirada: this.mirada, habla: this.habla, fase: this.fase, trazo: TINTA }); if (gato) { poli(c, [[X - 9, 14], [X + 9, 14], [X, 25]], '#f07f92'); for (const s of [-1, 1]) for (const d of [-8, 6]) linea(c, [[X + s * 48, 26 + d], [X + s * 100, 20 + d * 2.2]], '#fff', 4); } else ovalo(c, 62, 10, 21, 15, TINTA); c.restore();
  }
}
export const perro = (op = {}) => new Cuadrupedo(op, { alto_: 430, sombra: 200, color: '#c98a4b', especie: 'perro', collar: '#e5484d' });
export const gato = (op = {}) => new Cuadrupedo(op, { alto_: 430, sombra: 190, color: '#f0a04b', especie: 'gato' });
class Ave extends Animal { _pinta(c, t) { const C = this.color, k = this.vuela ? onda(t, 3.5) : 0, y = this.vuela ? 0 : -46; if (!this.vuela) for (const x of [-16, 18]) { linea(c, [[x, -56], [x, -6]], '#e08a1f', 9); linea(c, [[x - 14, -4], [x + 18, -4]], '#e08a1f', 9); } poli(c, [[-90, y - 70], [-176, y - 96], [-170, y - 50], [-84, y - 34]], tono(C, -0.25)); ovalo(c, 0, y - 80, 96, 84, C); ovalo(c, 20, y - 62, 58, 56, this.panza ?? tono(C, 0.5), { plano: 1 }); ovalo(c, 62, y - 168, 62, 60, C); if (this.cresta) for (const x of [36, 62, 88]) ovalo(c, x, y - 230, 16, 22, this.cresta); pintaCara(c, 62, y - 172, 54, this._cara, t, { mirada: this.mirada, fase: this.fase }); const a = this.habla * 14; poli(c, [[104, y - 176], [160, y - 160 - a], [106, y - 150]], '#f5a623'); if (a) poli(c, [[104, y - 158], [146, y - 146 + a], [102, y - 140]], '#e08a1f'); c.save(); c.translate(-10, y - 100); c.rotate(this.vuela ? -0.3 + k * 0.9 : 0.15); poli(c, [[24, -10], [-60, -30], [-128, 14], [-70, 34], [10, 34]], tono(C, -0.15), { curva: 1 }); c.restore(); } }
export const ave = (op = {}) => new Ave(op, { alto_: 290, sombra: 80, color: '#2fae74' });
