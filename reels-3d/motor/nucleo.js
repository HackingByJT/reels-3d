// Núcleo: materiales de caricatura, contorno de tinta, tiempo, curvas y azar repetible.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };

export const PALETA = {
  tinta: '#17122b', blanco: '#ffffff', crema: '#f6efdc', amarillo: '#ffc62e', rojo: '#e5484d',
  verde: '#2fae74', turquesa: '#2ed3c0', azul: '#4b7be5', morado: '#8a57d6', rosa: '#ff5fa2',
  naranja: '#f2872b', gris: '#8c90a8', madera: '#7a4f33', piel: '#a8693f', asfalto: '#3b3750',
};

// ---------- azar repetible: cada escena arranca con su propia semilla ----------
let _s = 1;
export const sembrar = (txt) => { _s = 7; for (const c of String(txt)) _s = (Math.imul(_s, 31) + c.charCodeAt(0)) >>> 0; };
export const azar = (a = 1, b) => {
  _s = (_s + 0x6d2b79f5) >>> 0;
  let t = Math.imul(_s ^ (_s >>> 15), 1 | _s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? u * a : a + u * (b - a);
};
export const elige = (lista) => lista[Math.floor(azar(lista.length))];

// ---------- curvas ----------
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mezcla = (a, b, k) => a + (b - a) * k;
/** 0→1 suave entre t0 y t1 */
export const suave = (t, t0, t1) => { const k = limita((t - t0) / Math.max(1e-6, t1 - t0)); return k * k * (3 - 2 * k); };
/** 0→1 lineal entre t0 y t1 */
export const lineal = (t, t0, t1) => limita((t - t0) / Math.max(1e-6, t1 - t0));
/** aparece con rebote: 0 antes de t0, se pasa un poco y se asienta en 1 */
export const rebote = (t, t0, dur = 0.45) => {
  const k = limita((t - t0) / dur); if (k <= 0) return 0; if (k >= 1) return 1;
  const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2;
};
/** 1 en t0 y se apaga; sirve para golpes y temblores */
export const golpe = (t, t0, dur = 0.4) => (t < t0 ? 0 : Math.exp(-5 * (t - t0) / dur));
/** 1 mientras t esté entre t0 y t1, con entradas y salidas suaves */
export const entre = (t, t0, t1, f = 0.25) => suave(t, t0, t0 + f) * (1 - suave(t, t1 - f, t1));
export const onda = (t, hz = 1, fase = 0) => Math.sin((t * hz + fase) * Math.PI * 2);

// ---------- materiales ----------
const _grad = new THREE.DataTexture(new Uint8Array([140, 140, 140, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1);
_grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true;
const _mats = new Map();
export function mat(color, op = {}) {
  const k = color + JSON.stringify(op);
  if (!_mats.has(k)) {
    _mats.set(k, op.luz
      ? new THREE.MeshBasicMaterial({ color, transparent: op.alfa !== undefined, opacity: op.alfa ?? 1, side: op.doble ? 2 : 0, fog: op.niebla ?? false })
      : new THREE.MeshToonMaterial({ color, gradientMap: _grad, transparent: op.alfa !== undefined, opacity: op.alfa ?? 1, side: op.doble ? 2 : 0 }));
  }
  return _mats.get(k);
}

// Contorno: segunda copia inflada, vista por dentro. Grosor constante en píxeles.
const _tintas = new Map();
export function tinta(px = 5, color = PALETA.tinta) {
  const k = px + color;
  if (!_tintas.has(k)) {
    _tintas.set(k, new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { c: { value: new THREE.Color(color) }, px: { value: px } },
      vertexShader: `attribute vec3 nSuave; uniform float px;
        void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.);
          vec3 n = normalize(normalMatrix * nSuave); vec2 d = (projectionMatrix * vec4(n,0.)).xy;
          float l = length(d); if(l>1e-5) d/=l;
          p.xy += d * px * smoothstep(.004,.03,length(modelViewMatrix[0].xyz)) * 2. / vec2(1080.,1920.) * p.w; gl_Position = p; }`,
      fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.); 
        #include <colorspace_fragment>
      }`,
    }));
  }
  return _tintas.get(k);
}
function normalesSuaves(g) {
  if (g.attributes.nSuave) return g;
  const p = g.attributes.position, n = g.attributes.normal, m = new Map();
  const key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) {
    const k = key(i); let e = m.get(k); if (!e) m.set(k, (e = { v: new THREE.Vector3(), vistos: new Set() }));
    const s = `${n.getX(i).toFixed(2)},${n.getY(i).toFixed(2)},${n.getZ(i).toFixed(2)}`;
    if (!e.vistos.has(s)) { e.vistos.add(s); e.v.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i))); }
  }
  const a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = m.get(key(i)).v; const l = v.length() || 1; a.set([v.x / l, v.y / l, v.z / l], i * 3); }
  g.setAttribute('nSuave', new THREE.BufferAttribute(a, 3));
  return g;
}

// ---------- geometrías (en caché, se comparten) ----------
const _geos = new Map();
const geo = (k, f) => { if (!_geos.has(k)) _geos.set(k, normalesSuaves(f())); return _geos.get(k); };
export const G = {
  caja: (x, y, z, r = 0.04) => geo(`c${x},${y},${z},${r}`, () => (r > 0 ? new RoundedBoxGeometry(x, y, z, 2, Math.min(r, x / 2.01, y / 2.01, z / 2.01)) : new THREE.BoxGeometry(x, y, z))),
  bola: (r = 1, s = 20) => geo(`b${r},${s}`, () => new THREE.SphereGeometry(r, s, Math.round(s * 0.7))),
  domo: (r, s = 24) => geo(`h${r},${s}`, () => new THREE.SphereGeometry(r, s, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
  cil: (r1, r2, h, s = 20) => geo(`l${r1},${r2},${h},${s}`, () => new THREE.CylinderGeometry(r1, r2, h, s)),
  cono: (r, h, s = 20) => geo(`o${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s)),
  capsula: (r, h, s = 14) => geo(`p${r},${h},${s}`, () => new THREE.CapsuleGeometry(r, h, 6, s)),
  dona: (r, g, s = 28, arco = Math.PI * 2) => geo(`d${r},${g},${s},${arco}`, () => new THREE.TorusGeometry(r, g, 10, s, arco)),
  /** silueta 2D [[x,y],...] convertida en volumen; suaviza con curva si curva=true */
  silueta: (pts, fondo = 0.2, bisel = 0.03, curva = false) => geo(`s${JSON.stringify(pts)}${fondo},${bisel},${curva}`, () => {
    const v = pts.map((p) => new THREE.Vector2(p[0], p[1]));
    const sh = new THREE.Shape(curva ? new THREE.SplineCurve([...v, v[0]]).getPoints(pts.length * 5).slice(0, -1) : v);
    const g = new THREE.ExtrudeGeometry(sh, { depth: fondo, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 10 });
    g.translate(0, 0, -fondo / 2); return g;
  }),
  /** tubo que pasa por puntos 3D */
  tubo: (pts, r = 0.03, s = 24) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), s, r, 8); return normalesSuaves(g); },
  plano: (x, y) => geo(`q${x},${y}`, () => new THREE.PlaneGeometry(x, y)),
};

/**
 * Pieza = malla de color plano + contorno de tinta.
 * op: { pos:[x,y,z], rot:[x,y,z], esc:n|[x,y,z], linea:px|0, luz:true, alfa:0..1 }
 */
export function pieza(g, color, op = {}) {
  const m = new THREE.Mesh(g, typeof color === 'string' ? mat(color, { luz: op.luz, alfa: op.alfa, doble: op.doble }) : color);
  if (op.linea !== 0 && !op.luz && op.alfa === undefined) {
    const o = new THREE.Mesh(g, tinta(op.linea ?? 5)); o.name = 'tinta'; m.add(o);
  }
  return coloca(m, op);
}
export function coloca(o, { pos, rot, esc } = {}) {
  if (pos) o.position.set(...pos);
  if (rot) o.rotation.set(...rot);
  if (esc !== undefined) Array.isArray(esc) ? o.scale.set(...esc) : o.scale.setScalar(esc);
  return o;
}
export const grupo = (...hijos) => { const g = new THREE.Group(); if (hijos.length) g.add(...hijos.flat()); return g; };

// ---------- brillos ----------
let _halo;
function texHalo() {
  if (_halo) return _halo;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return (_halo = new THREE.CanvasTexture(c));
}
/** resplandor redondo que siempre mira a cámara */
export function halo(color = '#ffb84d', tam = 3, fuerza = 0.6) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), color, transparent: true, opacity: fuerza, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(tam); s.fuerza = (f) => { s.material.opacity = f; return s; }; return s;
}
/** cono de luz de farol: la punta queda en el origen y baja `alto` */
export function rayo(color = '#ffcf7a', alto = 5, radio = 1.6, fuerza = 0.3) {
  const g = new THREE.CylinderGeometry(0.12, radio, alto, 28, 1, true); g.translate(0, -alto / 2, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(color) }, f: { value: fuerza }, h: { value: alto } },
    vertexShader: 'varying float k; uniform float h; void main(){ k = -position.y/h; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying float k; uniform vec3 c; uniform float f; void main(){ gl_FragColor = vec4(c, f*.5*(1.-k*.85)); }',
  }));
  m.fuerza = (f) => { m.material.uniforms.f.value = f; return m; }; return m;
}
/** sombra de mancha en el piso */
export function sombra(rx = 1, rz = 0.5, alfa = 0.35) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#0a0718', transparent: true, opacity: alfa, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.012; return m;
}
/** plano con dibujo 2D: dibuja(ctx, ancho, alto). Llama .pinta(fn) para cambiarlo. */
export function lamina(w, h, dibuja, res = 256, op = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * res); c.height = Math.round(h * res);
  const x = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: op.transparente ?? false, side: op.doble ? 2 : 0, fog: false }));
  m.pinta = (f) => { x.save(); x.clearRect(0, 0, c.width, c.height); f(x, c.width, c.height); x.restore(); tex.needsUpdate = true; return m; };
  return dibuja ? m.pinta(dibuja) : m;
}
