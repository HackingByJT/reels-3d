// Página que Chromium abre: carga el proyecto y expone window.cuadro(n) → JPEG en base64.
import { THREE, sembrar, limita, mezcla, suave, onda, golpe, G, pieza, sombra, azar } from './nucleo.js';
import { crearUI, agrupar, subtitulos, marca, cierre, W, H } from './ui.js';
import { Escena2D, buscaPalabra, pendientes, clips } from './dos.js';

const CIELOS = {
  noche: ['#0c0823', '#1b1450', '#35206b'], azulnoche: ['#070d24', '#0d1a3d', '#14264f'], dia: ['#3f8fe0', '#7cc0f2', '#d3ecf7'],
  atardecer: ['#2b1a5e', '#b0457a', '#ffad5c'], amanecer: ['#27407e', '#8590cf', '#ffd2a6'], escenario: ['#0a0618', '#231148', '#3a1a72'],
  rosa: ['#3b0f45', '#a02a86', '#ff5fa2'], verde: ['#06231f', '#0d4a40', '#178a6d'], rojo: ['#24060e', '#5c1022', '#a4243b'], interior: ['#1d1638', '#2c2150', '#40306b'],
};
const LUCES = { noche: [1.5, 2.0, '#8f86ff', '#fff1d6'], dia: [2.1, 2.3, '#dff1ff', '#fff6e0'], calida: [1.6, 2.2, '#c79bff', '#ffd79a'] };

const canvasGL = document.createElement('canvas');
const lienzo = document.createElement('canvas'); lienzo.width = W; lienzo.height = H; document.body.append(lienzo);
const x = lienzo.getContext('2d', { alpha: false });
let R, L, escenas = [], lineas = [], cfg, modulo, hoja = 1;

class Escena {
  constructor(d) {
    this.d = d; this.dur = d.fin - d.ini; this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 400); this.cam.position.set(0, 1.6, 10); this._mira = new THREE.Vector3(0, 1.2, 0);
    this.cielo('noche');
  }
  /** cielo('noche'|'dia'|'atardecer'|'escenario'... o [arriba,medio,abajo], {estrellas:0..1, luz:'noche'|'dia'|'calida', niebla}) */
  cielo(n = 'noche', op = {}) {
    const c = Array.isArray(n) ? n : CIELOS[n]; if (!c) throw new Error(`cielo '${n}' no existe. Hay: ${Object.keys(CIELOS).join(', ')}`);
    const dia = n === 'dia' || n === 'amanecer'; const l = LUCES[op.luz ?? (dia ? 'dia' : n === 'atardecer' ? 'calida' : 'noche')];
    for (const o of [this._cielo, this._hemi, this._sol, this._sol?.target]) if (o) this.scene.remove(o);
    const u = { a: { value: new THREE.Color(c[0]) }, b: { value: new THREE.Color(c[1]) }, d: { value: new THREE.Color(c[2]) }, e: { value: op.estrellas ?? (dia || n === 'interior' ? 0 : 1) } };
    this._cielo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }',
      fragmentShader: `varying vec2 v; uniform vec3 a,b,d; uniform float e;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        void main(){ vec3 c = v.y>.5 ? mix(b,a,(v.y-.5)*2.) : mix(d,b,v.y*2.);
          vec2 g = v*vec2(18.,32.), i=floor(g), f=fract(g)-vec2(.2+.6*h(i),.2+.6*h(i+7.)); float r=h(i+3.);
          if(r>.72 && v.y>.3) c += e*(.35+.65*h(i+9.))*smoothstep(.055,.02,length(f)*(.6+r*.6))*smoothstep(.3,.5,v.y);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }` }));
    this._cielo.frustumCulled = false; this._cielo.renderOrder = -10; this.scene.add(this._cielo);
    this._hemi = new THREE.HemisphereLight(l[2], '#4a3a78', l[0]); this._sol = new THREE.DirectionalLight(l[3], l[1]); this._sol.position.set(-3.5, 6, 5); this.scene.add(this._hemi, this._sol);
    this.scene.fog = op.niebla === 0 ? null : new THREE.Fog(op.colorNiebla ?? c[1], 1, 2); this._niebla = op.niebla;
    return this;
  }
  /** Suma objetos a la escena; devuelve el primero */
  pon(...o) { this.scene.add(...o); return o[0]; }
  /** Piso plano. y=altura */
  piso(color = '#2a2344', y = 0, tam = 160) { const m = pieza(G.plano(tam, tam), color, { linea: 0, rot: [-Math.PI / 2, 0, 0], pos: [0, y, 0] }); m.material = m.material.clone(); m.material.depthWrite = false; m.renderOrder = -5; this.scene.add(m); return m; }
  /** Segundo (local a la escena) en que se dice la palabra. n = número de aparición */
  cuando(palabra, n = 1) { return buscaPalabra(this.d, palabra, n); }
  /** Coloca la cámara: posición y punto al que mira */
  mira(pos, a, fov) { this.cam.position.set(...pos); this._mira.set(...a); if (fov) this.cam.fov = fov; }
  /** Calcula la cámara para que `ancho` metros llenen la pantalla con `centro` en medio (se ven ancho×1.78 de alto).
   *  giro: grados alrededor (+ = desde la derecha), alza: grados de picado. Úsalo dentro de tomas: [t, ...e.vista({...})] */
  vista({ centro = [0, 1, 0], ancho = 3, giro = 0, alza = 6, fov = 30 } = {}) {
    const d = ancho / (2 * Math.tan(fov * Math.PI / 360) * W / H), g = giro * Math.PI / 180, a = alza * Math.PI / 180;
    return [[centro[0] + d * Math.sin(g) * Math.cos(a), Math.max(0.12, centro[1] + d * Math.sin(a)), centro[2] + d * Math.cos(g) * Math.cos(a)], centro, fov];
  }
  /** Movimiento de cámara por tomas: [[t, [pos], [mira], fov?], ...] */
  tomas(t, ks) {
    let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)], k = a === b ? 1 : suave(t, a[0], b[0]);
    const m = (p, q) => p.map((v, j) => mezcla(v, q[j], k)); this.mira(m(a[1], b[1]), m(a[2], b[2]), mezcla(a[3] ?? 30, b[3] ?? a[3] ?? 30, k));
  }
  /** Temblor de cámara tras un golpe */
  tiembla(t, t0, f = 0.08) { this._tem = Math.max(this._tem || 0, golpe(t, t0, 0.35) * f); }
  /** Punto 3D (u objeto) → píxeles de pantalla [x,y]. Llámalo DESPUÉS de e.tomas()/e.mira() */
  aPantalla(o, dy = 0) { const v = o.isObject3D ? o.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...o); v.y += dy; this._cam(0); v.project(this.cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; }
  _cam(t) {
    const c = this.cam; c.updateProjectionMatrix(); c.lookAt(this._mira); c.updateMatrixWorld(); this.scene.updateMatrixWorld();
    if (this.scene.fog) { const n = this._niebla ?? Math.max(24, c.position.distanceTo(this._mira) * 1.7); this.scene.fog.near = n; this.scene.fog.far = n * 3.2; } // la niebla empieza detrás del sujeto, esté cerca o lejos
  }
  cuadro(t, ctx, ui) {
    this._tem = 0; ctx.save(); // la UI se dibuja después del 3D, así que se graba y se repite
    const cola = []; const grab = new Proxy(ui, { get: (o, p) => (typeof o[p] === 'function' && p !== 'alfa' ? (...a) => { cola.push([p, a]); } : o[p]) });
    this.act?.(t, grab); this._cam(t);
    if (this._tem) { this.cam.position.x += onda(t, 17) * this._tem; this.cam.position.y += onda(t, 23, 0.3) * this._tem; this.cam.updateMatrixWorld(); }
    R.render(this.scene, this.cam); ctx.drawImage(canvasGL, 0, 0, W, H);
    for (const [p, a] of cola) ui[p](...a); ctx.restore();
  }
}

function asegurar(i) {
  const d = L.escenas[i]; if (escenas[i]) return escenas[i];
  const f = modulo.default[d.id]; if (!f) throw new Error(`escenas.js no tiene la escena '${d.id}'`);
  sembrar(d.id); const e = L.estilo === '2d' ? new Escena2D(d) : new Escena(d); e.act = f(e); if (typeof e.act !== 'function') throw new Error(`La escena '${d.id}' debe devolver una función (t, ui) => {...}`);
  return (escenas[i] = e);
}
let vin; function vineta() { if (!vin) { vin = document.createElement('canvas'); vin.width = W / 4; vin.height = H / 4; const c = vin.getContext('2d'), g = c.createRadialGradient(W / 8, H / 8, H / 12, W / 8, H / 8, H / 6.4); g.addColorStop(0, 'rgba(5,2,16,0)'); g.addColorStop(1, 'rgba(5,2,16,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } x.drawImage(vin, 0, 0, W, H); }

window.preparar = async (op = {}) => {
  hoja = op.escala ?? 1;
  [L, cfg] = await Promise.all(['/proyecto/build/linea_tiempo.json', '/config.json'].map((u) => fetch(u).then((r) => r.json())));
  await Promise.all([500, 800, 900].map((p) => document.fonts.load(`${p} 40px Figtree`, 'añ¿')));
  Object.assign(clips, L.clips || {});
  modulo = await import('/proyecto/escenas.js');
  if (L.estilo !== '2d') {
    R = new THREE.WebGLRenderer({ canvas: canvasGL, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    R.setPixelRatio(1); R.setSize(W * hoja, H * hoja, false); R.outputColorSpace = THREE.SRGBColorSpace;
  }
  lineas = L.escenas.flatMap((e) => agrupar(e.palabras));
  return { dur: L.dur, escenas: L.escenas.map((e) => ({ id: e.id, ini: e.ini, fin: e.fin })) };
};

window.dibujar = (T) => {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); const ui = crearUI(x), E = L.escenas;
  E.forEach((d, i) => {
    const tr = d.transicion ?? 'fundido', sig = E[i + 1], ts = sig ? sig.transicion ?? 'fundido' : 'fundido', m = { corte: 0, fundido: 0.16, barrido: 0.17 }, a = i ? m[tr] ?? 0.16 : 0, b = m[ts] ?? 0.16;
    const ini = i ? d.ini - a : -1, fin = d.fin + (sig ? b : 0.4); if (T < ini || T >= fin) return;
    const k = a ? suave(T, ini, ini + 2 * a) : 1, ks = b ? suave(T, fin - 2 * b, fin) : 0;
    x.save();
    if (tr === 'fundido') x.globalAlpha = k; else if (tr === 'barrido' && k < 1) { x.translate((1 - k) * W, 0); }
    if (ts === 'barrido' && sig && ks > 0) x.translate(-ks * W, 0);
    x.beginPath(); x.rect(0, 0, W, H); x.clip();
    asegurar(i).cuadro(T - d.ini, x, ui); x.restore();
  });
  vineta(); { const g = x.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, 'rgba(8,4,26,.58)'); g.addColorStop(0.55, 'rgba(8,4,26,.44)'); g.addColorStop(1, 'rgba(8,4,26,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 620); }
  if (T < L.finVoz + 0.4) { subtitulos(x, lineas, T, cfg.subtitulos); marca(x, cfg.canal, T); }
  if (L.cierre && T > L.cierre.ini) cierre(x, cfg.canal, cfg.frase_cierre || 'Sígueme para más', T - L.cierre.ini, suave(T, L.cierre.ini, L.cierre.ini + 0.3));
};
// fotos, clips y mapas se piden al dibujar: si algo faltaba, espera y repite el cuadro
window.cuadro = async (T, cal = 0.93) => { window.dibujar(T); for (let i = 0; pendientes.size && i < 6; i++) { await Promise.all([...pendientes]); window.dibujar(T); } return lienzo.toDataURL('image/jpeg', cal).slice(23); };
window.lista = true;
