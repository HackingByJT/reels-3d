// Capa 2D: subtítulos, titulares, etiquetas, tarjetas. Todo se dibuja cada cuadro (sin estado).
import { PALETA as P, suave, rebote, limita, golpe } from './nucleo.js';
export const W = 1080, H = 1920;
const F = (peso, px) => `${peso} ${px}px Figtree, sans-serif`;
const caja = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };

const ICONOS = {
  check: (x) => { x.moveTo(-9, 1); x.lineTo(-3, 7); x.lineTo(9, -6); },
  x: (x) => { x.moveTo(-7, -7); x.lineTo(7, 7); x.moveTo(7, -7); x.lineTo(-7, 7); },
  mas: (x) => { x.moveTo(-8, 0); x.lineTo(8, 0); x.moveTo(0, -8); x.lineTo(0, 8); },
  flecha: (x) => { x.moveTo(-8, 0); x.lineTo(8, 0); x.moveTo(2, -6); x.lineTo(8, 0); x.lineTo(2, 6); },
  alerta: (x) => { x.moveTo(0, -9); x.lineTo(0, 2); x.moveTo(0, 8); x.lineTo(0, 8.5); },
  reloj: (x) => { x.moveTo(0, -8); x.lineTo(0, 0); x.lineTo(6, 3); },
  corazon: (x) => { x.moveTo(0, 8); x.bezierCurveTo(-16, -3, -6, -13, 0, -4); x.bezierCurveTo(6, -13, 16, -3, 0, 8); },
};

/** Cifra o palabra gigante con relleno dorado, filo de color y borde blanco. Centrada en 0,0 */
export function pintaCifra(x, txt, tam = 300, { colores = ['#fff0a8', '#ffc62e', '#f28a16'], filo = '#c81f36', borde = '#fff', max = 980 } = {}) {
  x.save(); x.font = F(900, tam); const k = Math.min(1, max / x.measureText(txt).width); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (borde) { x.strokeStyle = borde; x.lineWidth = tam * 0.2; x.strokeText(txt, 0, 0); }
  x.strokeStyle = filo; x.lineWidth = tam * 0.115; x.strokeText(txt, 0, tam * 0.014); x.strokeText(txt, 0, 0);
  const g = x.createLinearGradient(0, -tam * 0.38, 0, tam * 0.38); colores.forEach((c, i) => { const n = colores.length; g.addColorStop(i / n, c); g.addColorStop((i + 0.86) / n, c); }); x.fillStyle = g; x.fillText(txt, 0, 0); x.restore();
}
/** Placa oscura con filo claro. Centrada en 0,0 */
export function pintaPlaca(x, txt, tam = 64, { fondo = '#15224a', color = '#fff', filo = '#ffd98a' } = {}) {
  x.font = F(900, tam); const w = x.measureText(txt).width + tam * 1.0, h = tam * 1.62; caja(x, -w / 2, -h / 2, w, h, tam * 0.3); x.fillStyle = fondo; x.fill(); x.strokeStyle = filo; x.lineWidth = tam * 0.075; x.stroke(); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, tam * 0.05);
}

/** Crea el pincel de UI para un contexto 2D ya posicionado en 1080×1920 */
export function crearUI(x) {
  const conAlfa = (a, f) => { if (a <= 0.003) return; x.save(); x.globalAlpha *= limita(a); f(); x.restore(); };
  const ui = {
    ctx: x, W, H,
    alfa: conAlfa,

    /** Titular grande inclinado. op:{t, desde, hasta, y, x, tam, color, giro, borde} */
    titular(txt, { t, desde = 0, hasta = 1e9, y = 1500, x: cx = W / 2, tam = 118, color = P.amarillo, giro = -0.05, max = 960 } = {}) {
      const k = rebote(t, desde, 0.5); const a = limita(k * 2) * (1 - suave(t, hasta - 0.25, hasta));
      conAlfa(a, () => {
        x.font = F(900, tam); const s = Math.min(1, max / x.measureText(txt).width);
        x.translate(cx, y); x.rotate(giro); x.scale(k * s, k * s);
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
        x.strokeStyle = P.tinta; x.lineWidth = tam * 0.2; x.strokeText(txt, 0, tam * 0.05); x.strokeText(txt, 0, 0);
        x.fillStyle = color; x.fillText(txt, 0, 0);
      });
    },

    /** Cifra gigante dorada que cae en su sitio. op:{x, y, tam, colores:[...], filo, giro} */
    cifra(txt, { t, desde = 0, hasta = 1e9, y = 1000, x: cx = W / 2, tam = 330, giro = 0, colores, filo, borde, max } = {}) {
      if (t < desde) return; const q = suave(t, desde, desde + 0.18), z = 1 + (1 - q) * 1.1 + golpe(t, desde + 0.18, 0.3) * 0.07;
      conAlfa(q * (1 - suave(t, hasta - 0.2, hasta)), () => { x.translate(cx, y); x.rotate(giro); x.scale(z, z); pintaCifra(x, String(txt), tam, { colores, filo, borde, max }); });
    },

    /** Placa oscura con filo dorado: "48 AÑOS" */
    placa(txt, { t, desde = 0, hasta = 1e9, y = 1500, x: cx = W / 2, tam = 66, giro = 0, fondo, color, filo } = {}) {
      const k = rebote(t, desde, 0.4); conAlfa(limita(k * 2) * (1 - suave(t, hasta - 0.2, hasta)), () => { x.translate(cx, y); x.rotate(giro); x.scale(k, k); pintaPlaca(x, txt, tam, { fondo, color, filo }); });
    },

    /** Pastilla con icono. icono: check|x|mas|flecha|alerta|reloj|corazon */
    etiqueta(txt, { t, desde = 0, hasta = 1e9, y = 1545, x: cx = W / 2, color = P.amarillo, icono = 'check', tam = 44, tachar } = {}) {
      const k = rebote(t, desde, 0.4); const a = limita(k * 2) * (1 - suave(t, hasta - 0.2, hasta));
      conAlfa(a, () => {
        x.font = F(800, tam); const tw = x.measureText(txt).width, ic = icono ? tam * 1.15 : 0, w = tw + ic + tam * 1.3, h = tam * 1.85;
        x.translate(cx, y); x.scale(k, k);
        caja(x, -w / 2, -h / 2, w, h, h / 2); x.fillStyle = 'rgba(18,13,36,.94)'; x.fill(); x.strokeStyle = color; x.lineWidth = 4.5; x.stroke();
        const x0 = -w / 2 + tam * 0.62;
        if (icono) {
          x.save(); x.translate(x0 + tam * 0.4, 0); x.fillStyle = color; x.beginPath(); x.arc(0, 0, tam * 0.42, 0, 7); x.fill();
          x.scale(tam / 44, tam / 44); x.strokeStyle = P.tinta; x.fillStyle = P.tinta; x.lineWidth = 4.5; x.lineCap = x.lineJoin = 'round';
          x.beginPath(); (ICONOS[icono] || ICONOS.check)(x); icono === 'corazon' ? x.fill() : x.stroke(); x.restore();
        }
        x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(txt, x0 + ic, 2);
        if (tachar !== undefined) { const q = suave(t, tachar, tachar + 0.25); if (q > 0) { x.strokeStyle = P.rojo; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0 + ic - 8, 4); x.lineTo(x0 + ic - 8 + (tw + 16) * q, -4); x.stroke(); } }
      });
    },

    /** Sello de goma: cae grande y golpea */
    sello(txt, { t, desde = 0, hasta = 1e9, y = 1440, x: cx = W / 2, color = P.rojo, giro = -0.16, tam = 96 } = {}) {
      if (t < desde) return; const q = suave(t, desde, desde + 0.16);
      conAlfa(q * (1 - suave(t, hasta - 0.2, hasta)), () => {
        const lin = txt.split('\n'); x.font = F(900, tam); const w = Math.max(...lin.map((l) => x.measureText(l).width)) + 70, h = lin.length * tam * 1.05 + 46;
        const z = 1 + (1 - q) * 1.3 + golpe(t, desde + 0.16, 0.25) * 0.05;
        x.translate(cx, y); x.rotate(giro); x.scale(z, z);
        caja(x, -w / 2, -h / 2, w, h, 14); x.fillStyle = 'rgba(20,12,34,.72)'; x.fill(); x.strokeStyle = color; x.lineWidth = 11; x.stroke();
        x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
        lin.forEach((l, i) => x.fillText(l, 0, (i - (lin.length - 1) / 2) * tam * 1.05 + 5));
      });
    },

    /** Tarjeta de papel con barras. barras:[{texto, valor:0..1, color, desde, tachar}] */
    barras(titulo, sub, barras, { t, desde = 0, hasta = 1e9, y = 760, giro = -0.025, ancho = 880, valores = false } = {}) {
      const k = rebote(t, desde, 0.5); const alto = 190 + barras.length * 132;
      conAlfa(limita(k * 2) * (1 - suave(t, hasta - 0.25, hasta)), () => {
        x.translate(W / 2, y); x.rotate(giro); x.scale(k, k); const X = -ancho / 2, Y = -alto / 2;
        caja(x, X + 8, Y + 14, ancho, alto, 24); x.fillStyle = 'rgba(8,5,20,.55)'; x.fill();
        caja(x, X, Y, ancho, alto, 24); x.fillStyle = P.crema; x.fill();
        x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = P.tinta;
        let tam = 50; x.font = F(900, tam); while (x.measureText(titulo).width > ancho - 88) x.font = F(900, (tam -= 2));
        x.fillText(titulo, X + 44, Y + 74);
        x.font = F(500, 32); x.fillStyle = '#6d667f'; x.fillText(sub || '', X + 44, Y + 116);
        barras.forEach((b, i) => {
          const by = Y + 184 + i * 132, q = suave(t, b.desde ?? desde + 0.4 + i * 0.2, (b.desde ?? desde + 0.4 + i * 0.2) + 0.9);
          x.font = F(800, 38); x.fillStyle = P.tinta; x.textAlign = 'left'; x.fillText(b.texto, X + 44, by);
          if (b.cifra) { x.textAlign = 'right'; x.globalAlpha *= 1; x.fillText(typeof b.cifra === 'number' ? Math.round(b.cifra * q) + (b.unidad ?? '') : b.cifra, X + ancho - 44, by); }
          caja(x, X + 44, by + 18, ancho - 88, 48, 12); x.fillStyle = '#ddd4bd'; x.fill();
          x.save(); x.clip(); x.fillStyle = b.color || P.amarillo; x.fillRect(X + 44, by + 18, (ancho - 88) * b.valor * q, 48); x.restore();
          x.strokeStyle = P.tinta; x.lineWidth = 5; x.stroke();
          if (b.tachar !== undefined) { const z = suave(t, b.tachar, b.tachar + 0.3); if (z > 0) { x.strokeStyle = P.rojo; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(X + 30, by + 4); x.lineTo(X + 30 + (ancho - 60) * z, by + 4 - 34 * z); x.stroke(); } }
        });
      });
    },

    /** Papelito con frase entre comillas, para opiniones o mitos */
    papel(txt, { t, desde = 0, hasta = 1e9, x: cx = W / 2, y = 1300, giro = -0.03, tam = 46, fondo = '#fff', color = P.tinta } = {}) {
      const k = rebote(t, desde, 0.4);
      conAlfa(limita(k * 2) * (1 - suave(t, hasta - 0.2, hasta)), () => {
        x.font = F(800, tam); const w = x.measureText(txt).width + tam * 1.3, h = tam * 1.9;
        x.translate(cx, y); x.rotate(giro); x.scale(k, k);
        caja(x, -w / 2 + 5, -h / 2 + 9, w, h, 12); x.fillStyle = 'rgba(8,5,20,.5)'; x.fill();
        caja(x, -w / 2, -h / 2, w, h, 12); x.fillStyle = fondo; x.fill();
        x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, 3);
      });
    },

    /** Globo de diálogo; la cola apunta a (px,py) */
    globo(txt, { t, desde = 0, hasta = 1e9, x: cx = 540, y = 620, px = cx, py = y + 160, tam = 54 } = {}) {
      const k = rebote(t, desde, 0.35);
      conAlfa(limita(k * 2) * (1 - suave(t, hasta - 0.15, hasta)), () => {
        x.font = F(900, tam); const lin = txt.split('\n'), w = Math.max(...lin.map((l) => x.measureText(l).width)) + 76, h = lin.length * tam * 1.1 + 52;
        x.translate(cx, y); x.scale(k, k); const dx = px - cx, dy = py - y, s = Math.sign(dy) || 1;
        const forma = () => { caja(x, -w / 2, -h / 2, w, h, 36); }; const cola = () => { const b = limita(dx, -w / 2 + 70, w / 2 - 70); x.beginPath(); x.moveTo(b - 26, s * (h / 2 - 6)); x.lineTo(dx, dy); x.lineTo(b + 26, s * (h / 2 - 6)); };
        x.lineJoin = 'round'; x.strokeStyle = P.tinta; x.lineWidth = 14; cola(); x.closePath(); x.stroke(); forma(); x.stroke();
        x.fillStyle = '#fff'; forma(); x.fill(); cola(); x.fill();
        x.fillStyle = P.tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; lin.forEach((l, i) => x.fillText(l, 0, (i - (lin.length - 1) / 2) * tam * 1.1 + 3));
      });
    },

    /** Número que sube. formato por defecto con comas */
    contador(hastaValor, unidad, { t, desde = 0, dur = 1.2, hasta = 1e9, y = 1440, x: cx = W / 2, color = P.amarillo, tam = 170, prefijo = '', decimales = 0 } = {}) {
      const a = suave(t, desde, desde + 0.2) * (1 - suave(t, hasta - 0.25, hasta));
      conAlfa(a, () => {
        const k = limita((t - desde) / dur), v = hastaValor * (1 - (1 - k) ** 3);
        const n = prefijo + v.toLocaleString('en-US', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
        x.font = F(900, tam); const wn = x.measureText(n).width; x.font = F(800, tam * 0.36); const wu = unidad ? x.measureText(unidad).width + 22 : 0;
        const s = Math.min(1, 960 / (wn + wu)) * (1 + golpe(t, desde + dur, 0.3) * 0.08);
        x.translate(cx, y); x.scale(s, s); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.lineJoin = 'round'; x.strokeStyle = P.tinta;
        const X = -(wn + wu) / 2; x.font = F(900, tam); x.lineWidth = tam * 0.16; x.strokeText(n, X, tam * 0.36); x.fillStyle = color; x.fillText(n, X, tam * 0.36);
        if (unidad) { x.font = F(800, tam * 0.36); x.lineWidth = tam * 0.1; x.strokeText(unidad, X + wn + 22, tam * 0.36); x.fillStyle = '#fff'; x.fillText(unidad, X + wn + 22, tam * 0.36); }
      });
    },

    /** Letrero de lugar/año: texto blanco + chapa de color */
    letrero(txt, chapa, { t, desde = 0, hasta = 1e9, y = 560, x: cx = W / 2, color = P.rojo, tam = 92 } = {}) {
      const k = rebote(t, desde, 0.45), k2 = rebote(t, desde + 0.25, 0.4);
      conAlfa(limita(k * 2) * (1 - suave(t, hasta - 0.2, hasta)), () => {
        x.translate(cx, y); x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.scale(k, k); x.font = F(900, tam); x.lineJoin = 'round';
        const s = Math.min(1, 940 / x.measureText(txt).width); x.scale(s, s); x.strokeStyle = P.tinta; x.lineWidth = tam * 0.18; x.strokeText(txt, 0, 0); x.fillStyle = '#fff'; x.fillText(txt, 0, 0); x.restore();
        if (chapa && k2 > 0) { x.translate(0, tam * 1.05); x.scale(k2, k2); x.font = F(900, tam * 0.62); const w = x.measureText(chapa).width + 56; caja(x, -w / 2, -tam * 0.46, w, tam * 0.92, 12); x.fillStyle = color; x.fill(); x.fillStyle = '#fff'; x.fillText(chapa, 0, 3); }
      });
    },

    /** Flecha curva dibujada a mano entre dos puntos de pantalla */
    flecha([x0, y0], [x1, y1], { t, desde = 0, hasta = 1e9, color = P.rojo, curva = 0.3, grosor = 13 } = {}) {
      const q = suave(t, desde, desde + 0.45); if (q <= 0) return;
      conAlfa(1 - suave(t, hasta - 0.2, hasta), () => {
        const cx = (x0 + x1) / 2 - (y1 - y0) * curva, cy = (y0 + y1) / 2 + (x1 - x0) * curva;
        const B = (k) => [(1 - k) ** 2 * x0 + 2 * k * (1 - k) * cx + k * k * x1, (1 - k) ** 2 * y0 + 2 * k * (1 - k) * cy + k * k * y1];
        const pinta = (c, g) => { x.strokeStyle = c; x.lineWidth = g; x.lineCap = x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= 24; i++) x.lineTo(...B((q * i) / 24)); const [ax, ay] = B(q), [bx, by] = B(Math.max(0, q - 0.06)), an = Math.atan2(ay - by, ax - bx); x.stroke(); x.beginPath(); x.moveTo(ax + Math.cos(an + 2.5) * 46, ay + Math.sin(an + 2.5) * 46); x.lineTo(ax, ay); x.lineTo(ax + Math.cos(an - 2.5) * 46, ay + Math.sin(an - 2.5) * 46); x.stroke(); };
        pinta(P.tinta, grosor + 12); pinta(color, grosor);
      });
    },

    /** Círculo que resalta un punto de pantalla */
    circulo([cx, cy], r = 90, { t, desde = 0, hasta = 1e9, color = '#fff', grosor = 8 } = {}) {
      const q = suave(t, desde, desde + 0.4); if (q <= 0) return;
      conAlfa(1 - suave(t, hasta - 0.2, hasta), () => { x.strokeStyle = color; x.lineWidth = grosor; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, -1.5, -1.5 + Math.PI * 2 * q); x.stroke(); });
    },

    /** Cuadrícula de unidades que se van encendiendo (para "9 de cada 10") */
    cuadricula(total, encendidos, { t, desde = 0, dur = 1, hasta = 1e9, y = 1400, cols = 10, tam = 74, color = P.amarillo, apagado = 'rgba(255,255,255,.16)', dibujo } = {}) {
      conAlfa(suave(t, desde - 0.2, desde + 0.1) * (1 - suave(t, hasta - 0.2, hasta)), () => {
        const fil = Math.ceil(total / cols), n = encendidos * limita((t - desde) / dur);
        for (let i = 0; i < total; i++) {
          const cx = W / 2 + ((i % cols) - (Math.min(cols, total) - 1) / 2) * tam * 1.2, cy = y + (Math.floor(i / cols) - (fil - 1) / 2) * tam * 1.35, on = i < n;
          x.save(); x.translate(cx, cy); const s = on ? 0.6 + 0.4 * limita((n - i) * 2) : 0.9; x.scale(s, s); x.fillStyle = on ? color : apagado; x.strokeStyle = P.tinta; x.lineWidth = 5;
          if (dibujo) dibujo(x, tam, on); else { x.beginPath(); x.arc(0, -tam * 0.24, tam * 0.2, 0, 7); x.fill(); x.stroke(); caja(x, -tam * 0.3, 0, tam * 0.6, tam * 0.46, [tam * 0.26, tam * 0.26, 8, 8]); x.fill(); x.stroke(); }
          x.restore();
        }
      });
    },
  };
  return ui;
}

// ---------- subtítulos palabra por palabra ----------
/** Corta la escena en líneas cortas; respeta la puntuación. */
export function agrupar(palabras, max = 25) {
  const g = []; let a = [];
  const largo = (l) => l.map((w) => w.p).join(' ').length;
  for (const w of palabras) {
    if (a.length && largo([...a, w]) > max) { g.push(a); a = []; }
    a.push(w);
    if (/[.,;:!?…]["”»')]*$/.test(w.p) && (largo(a) >= 5 || /[.!?…]/.test(w.p))) { g.push(a); a = []; }
  }
  if (a.length) g.push(a);
  // una palabra corta sola al final de línea se une a la siguiente si cabe
  for (let i = 0; i < g.length - 1; i++) if (g[i].length > 2 && g[i].at(-1).p.length <= 3 && !/[.,;:!?…]/.test(g[i].at(-1).p) && largo([g[i].at(-1), ...g[i + 1]]) <= max + 2) g[i + 1].unshift(g[i].pop());
  return g;
}
export function subtitulos(x, lineas, T, est = {}) {
  const tam = est.tam ?? 62, y = est.y ?? 330;
  for (let i = 0; i < lineas.length; i++) {
    const L = lineas[i], ini = L[0].ini - 0.12, sig = lineas[i + 1]?.[0].ini - 0.12 || Infinity, fin = Math.min(sig, L.at(-1).fin + 0.45);
    if (T < ini || T > fin) continue;
    x.save(); x.globalAlpha *= suave(T, ini, ini + 0.1) * (sig === fin ? 1 : 1 - suave(T, fin - 0.15, fin));
    x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    x.font = F(800, tam); let esp = x.measureText(' ').width * 1.05, an = L.map((w) => x.measureText(w.p).width), tot = an.reduce((a, b) => a + b, 0) + esp * (L.length - 1);
    const s = Math.min(1, 960 / tot); x.translate(W / 2, y); x.scale(s, s); let cx = -tot / 2;
    L.forEach((w, j) => {
      const q = suave(T, w.ini - 0.05, w.ini + 0.1);
      x.save(); x.shadowColor = 'rgba(6,3,18,.75)'; x.shadowBlur = 16; x.shadowOffsetY = 4;
      if (q < 1) { x.save(); x.globalAlpha *= 0.62 * (1 - q); x.font = F(500, tam); x.fillStyle = '#e4e0f5'; x.textAlign = 'center'; x.fillText(w.p, cx + an[j] / 2, 0); x.restore(); }
      if (q > 0) { x.globalAlpha *= q; x.font = F(800, tam); x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(w.p, cx, 0); }
      x.restore();
      if (w.resaltar && q > 0) {
        const k = rebote(T, w.ini, 0.3), pw = an[j] + 26, ph = tam * 1.22; x.save(); x.globalAlpha *= limita(k); x.translate(cx + an[j] / 2, -tam * 0.33); x.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
        x.strokeStyle = '#5aa2ff'; x.lineWidth = 4; x.fillStyle = 'rgba(75,123,229,.26)'; x.fillRect(-pw / 2, -ph / 2, pw, ph); x.strokeRect(-pw / 2, -ph / 2, pw, ph);
        x.fillStyle = '#fff'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.fillRect(a * pw / 2 - 6, b * ph / 2 - 6, 12, 12); x.strokeRect(a * pw / 2 - 6, b * ph / 2 - 6, 12, 12); } x.restore();
      }
      cx += an[j] + esp;
    });
    x.restore();
  }
}

/** Nombre del canal: cambia de sitio cada tanto para que no lo recorten */
export function marca(x, canal, T) {
  if (!canal) return; const cada = 12, i = Math.floor(T / cada), k = T - i * cada, izq = i % 2 === 1;
  x.save(); x.globalAlpha *= 0.7 * suave(k, 0, 0.4) * (1 - suave(k, cada - 0.4, cada));
  x.font = F(800, 34); x.fillStyle = '#fff'; x.shadowColor = 'rgba(6,3,18,.7)'; x.shadowBlur = 10; x.textAlign = izq ? 'left' : 'right'; x.fillText(canal, izq ? 64 : W - 64, 440); x.restore();
}
/** Cierre con el nombre del canal */
export function cierre(x, canal, frase, t, ent = 1) {
  x.save(); x.globalAlpha *= ent; x.fillStyle = '#07040f'; x.fillRect(0, 0, W, H); const k = rebote(t, 0.15, 0.5);
  const g = x.createRadialGradient(W / 2, 900, 0, W / 2, 900, 700); g.addColorStop(0, 'rgba(94,52,170,.55)'); g.addColorStop(1, 'rgba(94,52,170,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.translate(W / 2, 880); x.textAlign = 'center'; x.textBaseline = 'middle'; x.scale(k, k);
  x.strokeStyle = P.amarillo; x.lineWidth = 12; x.beginPath(); x.arc(0, -120, 82, 0, 7); x.stroke(); x.fillStyle = P.amarillo; x.beginPath(); x.moveTo(-24, -160); x.lineTo(44, -120); x.lineTo(-24, -80); x.closePath(); x.fill();
  x.font = F(900, 84); const s = Math.min(1, 940 / x.measureText(canal).width); x.save(); x.scale(s, s); x.fillStyle = '#fff'; x.fillText(canal, 0, 40); x.restore();
  x.font = F(500, 46); x.fillStyle = '#cfc6ea'; x.fillText(frase, 0, 128); x.restore();
}
