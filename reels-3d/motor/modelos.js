// Librería de modelos 3D. Convención: piso en y=0, medidas en metros, TODOS miran hacia +X (derecha).
// Opciones comunes: { pos:[x,y,z], giro:grados, esc:n }. giro: 0=derecha, -90=a cámara, 180=izquierda, 90=de espaldas.
import { THREE, PALETA as P, G, pieza, grupo, coloca, halo, rayo, sombra, lamina, azar, elige, onda, limita, mezcla } from './nucleo.js';

const fin = (g, op = {}) => {
  if (op.pos) g.position.set(...op.pos); if (op.giro !== undefined) g.rotation.y = op.giro * Math.PI / 180; if (op.esc) g.scale.setScalar(op.esc);
  g.girar = (gr) => { g.rotation.y = gr * Math.PI / 180; return g; }; return g;
};
/** articulación: grupo colocado en el punto de giro */
const eje = (pos, ...h) => { const g = grupo(...h); g.position.set(...pos); return g; };
const oscuro = (c, k = 0.72) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const ojos = (x, y, z, r = 0.05, sep = 0.09) => [-1, 1].map((s) => pieza(G.bola(r, 12), P.tinta, { pos: [x, y, z + s * sep], linea: 0 }));

// ================= PERSONAS =================
/** persona({piel, pelo, camisa, pantalon, tenis, gorra, peinado:'corto'|'largo'|'afro'|'calvo'})
 *  .caminar(t, vel) .correr(t) .quieto(t) .pose({brazoD,brazoI,codoD,codoI,piernaD,piernaI,rodillaD,rodillaI,torso,cabeza,ladeo}) .mirarA(gr) .boca(0..1) .cara('normal'|'sorpresa'|'feliz'|'preocupada')
 *  Ángulos en grados: + hacia adelante. .manoD y .manoI son grupos donde se cuelgan objetos. */
export function persona(op = {}) {
  const c = { piel: P.piel, pelo: '#241a2b', camisa: P.turquesa, pantalon: '#3c5fb0', tenis: P.rojo, peinado: 'corto', ...op };
  const g = grupo(), o = {};
  const pierna = (z) => {
    const pie = eje([0, -0.4, 0], pieza(G.caja(0.3, 0.1, 0.15, 0.05), c.tenis, { pos: [0.06, -0.03, 0] }), pieza(G.caja(0.32, 0.045, 0.16, 0.02), P.blanco, { pos: [0.06, -0.08, 0], linea: 3 }));
    const rod = eje([0, -0.4, 0], pieza(G.capsula(0.082, 0.3), c.pantalon, { pos: [0, -0.18, 0] }), pie);
    return Object.assign(eje([0, 0.9, z], pieza(G.capsula(0.095, 0.3), c.pantalon, { pos: [0, -0.2, 0] }), rod), { rod, pie });
  };
  const brazo = (z) => {
    const mano = eje([0, -0.3, 0], pieza(G.bola(0.075, 14), c.piel)); const cod = eje([0, -0.28, 0], pieza(G.capsula(0.052, 0.2), c.piel, { pos: [0, -0.13, 0] }), mano);
    return Object.assign(eje([0, 0.5, z], pieza(G.capsula(0.072, 0.2), c.camisa, { pos: [0, -0.12, 0] }), cod), { cod, mano });
  };
  o.piernaD = pierna(0.1); o.piernaI = pierna(-0.1); o.brazoD = brazo(0.26); o.brazoI = brazo(-0.26);
  const cab = eje([0, 0.66, 0], pieza(G.cil(0.06, 0.07, 0.12, 12), oscuro(c.piel, 0.85), { pos: [0, -0.03, 0], linea: 3 }), pieza(G.bola(0.235, 24), c.piel, { pos: [0.01, 0.22, 0], esc: [0.95, 1.05, 0.95] }));
  const cara = grupo(); cab.add(cara);
  const oj = [-1, 1].map((s) => { const e = eje([0.205, 0.25, s * 0.088], pieza(G.bola(0.046, 14), P.blanco, { linea: 2, esc: [0.55, 1.1, 0.9] }), pieza(G.bola(0.026, 12), P.tinta, { pos: [0.024, 0, 0], linea: 0, esc: [0.6, 1.1, 1] })); cara.add(e); return e; });
  const ce = [-1, 1].map((s) => { const e = pieza(G.caja(0.02, 0.02, 0.085, 0.008), c.pelo, { pos: [0.222, 0.335, s * 0.09], linea: 0 }); cara.add(e); return e; });
  cara.add(pieza(G.bola(0.034, 12), oscuro(c.piel, 0.88), { pos: [0.238, 0.195, 0], linea: 2 }));
  const boca = pieza(G.bola(0.045, 14), '#5a1a2a', { pos: [0.205, 0.115, 0], linea: 2, esc: [0.35, 0.22, 1] }), risa = pieza(G.dona(0.06, 0.012, 16, Math.PI), '#5a1a2a', { pos: [0.212, 0.135, 0], linea: 0 }); risa.rotation.set(0, Math.PI / 2, Math.PI); cara.add(boca, risa);
  for (const s of [-1, 1]) cab.add(pieza(G.bola(0.05, 12), c.piel, { pos: [0, 0.21, s * 0.228], linea: 3, esc: [0.8, 1.1, 0.5] }));
  if (c.peinado === 'corto' || c.peinado === 'largo') cab.add(pieza(G.bola(0.25, 24), c.pelo, { pos: [-0.045, 0.285, 0], esc: [0.98, 0.9, 1.0] }));
  if (c.peinado === 'largo') cab.add(pieza(G.capsula(0.2, 0.2), c.pelo, { pos: [-0.12, 0.08, 0], esc: [0.65, 1, 1.12] }));
  if (c.peinado === 'afro') cab.add(pieza(G.bola(0.29, 26), c.pelo, { pos: [-0.16, 0.34, 0], esc: [0.95, 1, 1.12] }));
  if (c.gorra) cab.add(pieza(G.domo(0.268), c.gorra, { pos: [-0.03, 0.335, 0], esc: [1, 0.86, 1.02] }), pieza(G.caja(0.26, 0.035, 0.32, 0.015), c.gorra, { pos: [0.3, 0.35, 0] }));
  const torso = eje([0, 0.92, 0], pieza(G.capsula(0.19, 0.24, 18), c.camisa, { pos: [0, 0.32, 0], esc: [0.82, 1, 1.12] }), pieza(G.capsula(0.17, 0.02, 18), c.pantalon, { pos: [0, 0.04, 0], esc: [0.85, 0.62, 1.1] }), o.brazoD, o.brazoI, cab);
  const cuerpo = grupo(torso, o.piernaD, o.piernaI); g.add(sombra(0.42, 0.32), cuerpo);
  Object.assign(g, { cuerpo, torso, cabeza: cab, manoD: o.brazoD.mano, manoI: o.brazoI.mano });
  const r = Math.PI / 180;
  g.pose = (p = {}) => {
    const q = { brazoD: 0, brazoI: 0, codoD: 12, codoI: 12, piernaD: 0, piernaI: 0, rodillaD: 0, rodillaI: 0, torso: 0, cabeza: 0, ladeo: 0, abreD: 8, abreI: 8, alto: 0, ...p };
    for (const l of ['D', 'I']) { const s = l === 'D' ? 1 : -1; const b = o['brazo' + l], k = o['pierna' + l]; b.rotation.set(-s * q['abre' + l] * r, 0, q['brazo' + l] * r, 'YXZ'); b.cod.rotation.z = q['codo' + l] * r; k.rotation.z = q['pierna' + l] * r; k.rod.rotation.z = -q['rodilla' + l] * r; }
    torso.rotation.z = -q.torso * r; cab.rotation.z = -q.cabeza * r; cab.rotation.x = q.ladeo * r; cuerpo.position.y = q.alto; return g;
  };
  g.caminar = (t, v = 1) => { const a = t * Math.PI * 2 * v, s = Math.sin(a), k = Math.cos(a); return g.pose({ piernaD: s * 30, piernaI: -s * 30, rodillaD: Math.max(0, k) * 48, rodillaI: Math.max(0, -k) * 48, brazoD: -s * 30, brazoI: s * 30, codoD: 22, codoI: 22, torso: 3, alto: Math.abs(k) * 0.035 - 0.02 }); };
  g.correr = (t, v = 1.7) => { const a = t * Math.PI * 2 * v, s = Math.sin(a), k = Math.cos(a); return g.pose({ piernaD: s * 52, piernaI: -s * 52, rodillaD: 18 + Math.max(0, k) * 80, rodillaI: 18 + Math.max(0, -k) * 80, brazoD: -s * 55, brazoI: s * 55, codoD: 85, codoI: 85, torso: 13, alto: Math.abs(k) * 0.09 }); };
  g.quieto = (t, p = {}) => { g.pose({ brazoD: onda(t, 0.35) * 3, brazoI: -onda(t, 0.35) * 3, cabeza: onda(t, 0.2) * 2, ...p }); torso.scale.y = 1 + onda(t, 0.35) * 0.008; g.parpadea(t); return g; };
  g.parpadea = (t) => { const k = (t % 2.7) < 0.12 ? 0.12 : 1; oj.forEach((e) => (e.scale.y = k * (e.gr ?? 1))); return g; };
  g.mirarA = (gr) => { cab.rotation.y = gr * r; return g; };
  const sonrie = (k, tr = false) => { risa.visible = k > 0; boca.visible = k <= 0; risa.scale.set(k, k * 0.8, 1); risa.rotation.z = tr ? 0 : Math.PI; risa.position.y = tr ? 0.09 : 0.135; };
  g.boca = (a) => { sonrie(0); boca.scale.set(0.35, 0.22 + a * 0.75, 1 - a * 0.2); return g; };
  g.cara = (m = 'normal') => { const f = { normal: [1, 0, 0, 0.22], sorpresa: [1.3, 0.05, 0, 0.95], feliz: [1, 0.03, 0, 0.42], preocupada: [1.1, 0.02, 0.35, 0.3] }[m]; oj.forEach((e) => { e.gr = f[0]; e.scale.set(1, f[0], f[0]); }); ce.forEach((e, i) => { e.position.y = 0.335 + f[1]; e.rotation.x = (i ? 1 : -1) * f[2]; }); boca.scale.y = f[3]; sonrie(m === 'feliz' ? 1.25 : m === 'normal' ? 0.6 : m === 'preocupada' ? 0.75 : 0, m === 'preocupada'); return g; };
  g.pose(); g.cara(); return fin(g, op);
}

// ================= ANIMALES =================
/** perro({color, mancha, collar}) .correr(t) .caminar(t) .sentado(t) .ladrar(t) (0..1 abre) .cola(t) */
export function perro(op = {}) {
  const c = { color: '#c98542', mancha: '#f3dfbd', collar: P.rojo, ...op }, g = grupo(), osc = oscuro(c.color, 0.62);
  const pata = (x, z) => { const inf = eje([0, -0.2, 0], pieza(G.capsula(0.045, 0.14), c.color, { pos: [0, -0.09, 0] }), pieza(G.caja(0.13, 0.07, 0.1, 0.03), c.mancha, { pos: [0.03, -0.185, 0] })); return Object.assign(eje([x, 0.44, z], pieza(G.capsula(0.066, 0.13), c.color, { pos: [0, -0.08, 0] }), inf), { inf }); };
  const pt = [pata(0.27, 0.12), pata(0.27, -0.12), pata(-0.27, 0.12), pata(-0.27, -0.12)];
  const mand = eje([0.1, -0.075, 0], pieza(G.caja(0.2, 0.045, 0.13, 0.02), c.mancha, { pos: [0.1, 0, 0], linea: 4 }), pieza(G.caja(0.17, 0.022, 0.08, 0.01), '#ff7d92', { pos: [0.13, 0.03, 0], linea: 2 }));
  const or = [-1, 1].map((s) => eje([-0.04, 0.15, s * 0.13], pieza(G.capsula(0.06, 0.15), osc, { pos: [-0.02, -0.08, s * 0.03], esc: [0.9, 1, 0.5] })));
  const cab = eje([0.42, 0.75, 0], pieza(G.bola(0.19, 22), c.color, { esc: [1, 0.98, 0.95] }), pieza(G.caja(0.24, 0.13, 0.17, 0.06), c.mancha, { pos: [0.21, -0.03, 0] }), pieza(G.bola(0.045, 12), P.tinta, { pos: [0.335, 0.025, 0], linea: 0 }), mand, ...or,
    ...[-1, 1].flatMap((s) => [pieza(G.bola(0.046, 14), P.blanco, { pos: [0.145, 0.075, s * 0.085], linea: 2 }), pieza(G.bola(0.028, 12), P.tinta, { pos: [0.182, 0.078, s * 0.093], linea: 0 })]));
  const cola = eje([-0.4, 0.62, 0], pieza(G.capsula(0.04, 0.24), c.color, { pos: [-0.07, 0.13, 0], rot: [0, 0, 0.5] }));
  const tr = grupo(pieza(G.capsula(0.175, 0.46, 18), c.color, { pos: [0, 0.54, 0], rot: [0, 0, Math.PI / 2] }), pieza(G.capsula(0.12, 0.3, 16), c.mancha, { pos: [0.1, 0.455, 0], rot: [0, 0, Math.PI / 2], linea: 0, esc: [0.9, 1, 1.05] }), pieza(G.capsula(0.11, 0.14), c.color, { pos: [0.34, 0.63, 0], rot: [0, 0, -0.75] }), pieza(G.dona(0.135, 0.032), c.collar, { pos: [0.36, 0.65, 0], rot: [Math.PI / 2 + 0.1, 0.85, 0], linea: 3 }), cab, cola);
  const cu = grupo(tr, ...pt); g.add(sombra(0.55, 0.25), cu); Object.assign(g, { cabeza: cab, cuerpo: cu });
  const reset = () => { tr.rotation.z = 0; tr.position.set(0, 0, 0); cab.rotation.z = 0; pt.forEach((p, i) => p.position.set(i < 2 ? 0.27 : -0.27, 0.44, i % 2 ? -0.12 : 0.12)); cu.position.set(0, 0, 0); cu.rotation.z = 0; pt.forEach((p) => { p.rotation.z = 0; p.inf.rotation.z = 0; }); };
  g.cola = (t, hz = 3) => { cola.rotation.x = onda(t, hz) * 0.7; return g; };
  g.ladrar = (a) => { mand.rotation.z = -a * 0.55; cab.rotation.z = a * 0.28; return g; };
  g.correr = (t, v = 2.3) => { reset(); const a = t * Math.PI * 2 * v; pt.forEach((p, i) => { const f = i < 2 ? i * 0.35 : Math.PI * 0.9 + (i - 2) * 0.35; p.rotation.z = Math.sin(a + f) * 0.95; p.inf.rotation.z = -Math.max(0, Math.cos(a + f)) * 1.1; }); cu.position.y = Math.max(0, Math.sin(a + 0.8)) * 0.13; cu.rotation.z = Math.sin(a) * 0.09; or.forEach((e) => (e.rotation.z = -0.7 - Math.sin(a) * 0.35)); cola.rotation.z = 0.35 + Math.sin(a) * 0.3; return g; };
  g.caminar = (t, v = 1.3) => { reset(); const a = t * Math.PI * 2 * v; pt.forEach((p, i) => { const f = [0, Math.PI, Math.PI, 0][i]; p.rotation.z = Math.sin(a + f) * 0.42; p.inf.rotation.z = -Math.max(0, Math.cos(a + f)) * 0.6; }); cu.position.y = Math.abs(Math.sin(a)) * 0.02; return g.cola(t, 2); };
  g.sentado = (t = 0) => { reset(); tr.rotation.z = 0.6; tr.position.set(0.33, -0.09, 0); pt[0].position.x = pt[1].position.x = 0.22; pt[0].position.y = pt[1].position.y = 0.44; pt[2].rotation.z = pt[3].rotation.z = 1.35; pt[2].inf.rotation.z = pt[3].inf.rotation.z = -1.35; pt[2].position.set(-0.24, 0.23, 0.15); pt[3].position.set(-0.24, 0.23, -0.15); cab.rotation.z = -0.5; return g.cola(t, 1.6); };
  return fin(g, op);
}

/** oveja() .caminar(t) */
export function oveja(op = {}) {
  const c = { lana: '#ffffff', cara: '#3a3344', ...op }, g = grupo(), pt = [[0.2, 0.12], [0.2, -0.12], [-0.22, 0.12], [-0.22, -0.12]].map(([x, z]) => eje([x, 0.34, z], pieza(G.capsula(0.04, 0.2), c.cara, { pos: [0, -0.16, 0] })));
  const cu = grupo(...[[0, 0.56, 0, 0.27], [0.23, 0.58, 0.05, 0.2], [-0.25, 0.57, 0.04, 0.21], [0.05, 0.72, 0, 0.2], [-0.12, 0.7, 0.05, 0.18], [0.02, 0.52, 0.17, 0.2]].map(([x, y, z, r]) => pieza(G.bola(r, 16), c.lana, { pos: [x, y, z] })), eje([0.44, 0.7, 0], pieza(G.bola(0.13, 16), c.cara, { esc: [1.25, 1, 0.85] }), pieza(G.bola(0.11, 14), c.lana, { pos: [-0.05, 0.11, 0] }), ...[-1, 1].flatMap((s) => [pieza(G.bola(0.032, 12), P.blanco, { pos: [0.08, 0.035, s * 0.095], linea: 0 }), pieza(G.bola(0.017, 10), P.tinta, { pos: [0.098, 0.035, s * 0.115], linea: 0 }), pieza(G.capsula(0.03, 0.07), c.cara, { pos: [-0.05, 0.03, s * 0.15], rot: [s * 1.2, 0, 0], linea: 3 })])));
  g.add(sombra(0.45, 0.24), cu, ...pt); g.caminar = (t, v = 1.4) => { pt.forEach((p, i) => (p.rotation.z = Math.sin(t * v * 6.283 + [0, 3.14, 3.14, 0][i]) * 0.45)); cu.position.y = Math.abs(onda(t, v)) * 0.03; return g; }; return fin(g, op);
}
/** loro({cuerpo, ala, pecho}) parado en y=0. .hablar(0..1) .aletear(t) .quieto(t) */
export function loro(op = {}) {
  const c = { cuerpo: '#33b864', ala: '#1f8f8a', pecho: '#ffd23f', frente: P.rojo, ...op }, g = grupo();
  const plumas = [P.rojo, c.ala, P.azul].map((k, i) => pieza(G.capsula(0.05, 0.42), k, { pos: [-0.2 - i * 0.025, 0.2 - i * 0.04, (i - 1) * 0.055], rot: [0, 0, -0.35] }));
  const ala = [-1, 1].map((s) => eje([-0.02, 0.62, s * 0.2], pieza(G.bola(0.2, 18), c.ala, { pos: [-0.06, -0.17, s * 0.01], esc: [0.72, 1.3, 0.26], rot: [0, 0, -0.25] }), pieza(G.bola(0.12, 14), P.azul, { pos: [-0.13, -0.34, s * 0.015], esc: [0.62, 1.3, 0.28], rot: [0, 0, -0.3] })));
  const picoB = eje([0.17, -0.055, 0], pieza(G.bola(0.06, 14), '#3a3344', { pos: [0.02, -0.02, 0], esc: [0.9, 0.6, 0.85], linea: 4 }));
  const pico = pieza(G.silueta([[0, 0.09], [0.12, 0.08], [0.18, 0.0], [0.17, -0.13], [0.1, -0.05], [0, -0.05]], 0.07, 0.022, true), '#f3e6c8', { pos: [0.15, 0.02, 0] });
  const cab = eje([0.05, 0.84, 0], pieza(G.bola(0.21, 24), c.cuerpo), pieza(G.bola(0.12, 18), c.frente, { pos: [0.09, 0.12, 0], esc: [1, 0.75, 1.05], linea: 0 }), picoB, pico,
    ...[-1, 1].flatMap((s) => [pieza(G.bola(0.082, 16), P.blanco, { pos: [0.095, 0.035, s * 0.145], esc: [1, 1, 0.55], linea: 2 }), pieza(G.bola(0.036, 12), P.tinta, { pos: [0.115, 0.04, s * 0.19], esc: [1, 1, 0.5], linea: 0 })]));
  const cu = grupo(...plumas, pieza(G.bola(0.25, 24), c.cuerpo, { pos: [0, 0.47, 0], esc: [0.92, 1.3, 0.95], rot: [0, 0, 0.15] }), pieza(G.bola(0.19, 20), c.pecho, { pos: [0.075, 0.47, 0], esc: [0.92, 1.25, 0.95], linea: 0 }), ...ala, cab,
    ...[-1, 1].map((s) => pieza(G.caja(0.16, 0.06, 0.08, 0.03), '#8b7a80', { pos: [0.04, 0.1, s * 0.09] })));
  g.add(cu); Object.assign(g, { cabeza: cab, cuerpo: cu });
  g.hablar = (a) => { picoB.rotation.z = -a * 0.75; pico.rotation.z = a * 0.2; return g; };
  g.aletear = (t, hz = 4) => { const s = onda(t, hz); ala.forEach((e, i) => { const l = i ? 1 : -1; e.rotation.x = -l * (1.15 + s * 0.85); }); cu.position.y = 0.05 + s * 0.04; return g; };
  g.quieto = (t) => { ala.forEach((e) => (e.rotation.x = 0)); cab.rotation.z = onda(t, 0.4) * 0.08; cab.rotation.x = onda(t, 0.23) * 0.16; cu.position.y = Math.abs(onda(t, 0.8)) * 0.015; return g; };
  return fin(g, op);
}

// ================= VEHÍCULOS =================
const rueda = (r, a, rin = P.gris) => { const w = grupo(pieza(G.cil(r, r, a, 26), '#2a2636', { rot: [Math.PI / 2, 0, 0] }), pieza(G.cil(r * 0.56, r * 0.56, a * 1.12, 18), rin, { rot: [Math.PI / 2, 0, 0], linea: 3 })); for (let i = 0; i < 5; i++) { const q = (i / 5) * Math.PI * 2; w.add(pieza(G.cil(r * 0.09, r * 0.09, a * 1.2, 8), P.tinta, { pos: [Math.cos(q) * r * 0.34, Math.sin(q) * r * 0.34, 0], rot: [Math.PI / 2, 0, 0], linea: 0 })); } w.radio = r; return w; };
const rodar = (g, ruedas) => { g.rodar = (d) => { ruedas.forEach((w) => (w.rotation.z = -d / w.radio)); return g; }; };

/** carro({color, tipo:'sedan'|'taxi'|'jeepeta'}) .rodar(distancia) .luces(true) .frenos(true) .nombre */
export function carro(op = {}) {
  const c = { color: P.rojo, tipo: 'sedan', ...op }, g = grupo(), alt = c.tipo === 'jeepeta' ? 1.18 : 1; if (c.tipo === 'taxi') c.color = op.color ?? P.amarillo;
  const cab = c.tipo === 'jeepeta' ? [[-1.75, 0], [-1.6, 0.72], [0.35, 0.72], [0.95, 0]] : [[-1.35, 0], [-0.85, 0.62], [0.3, 0.62], [0.95, 0]];
  const vid = cab.map(([x, y], i) => [x * 0.9 + (i > 1 ? 0.02 : 0), y ? y - 0.1 : 0.05]);
  const cu = grupo(pieza(G.silueta([[-2.05, 0.05], [-2.08, 0.42], [-1.9, 0.6], [1.0, 0.62], [1.85, 0.5], [2.08, 0.34], [2.08, 0.05]], 1.55, 0.07), c.color, { pos: [0, 0.32, 0] }), pieza(G.silueta(cab, 1.28, 0.06), c.color, { pos: [0, 0.95, 0] }), pieza(G.silueta(vid, 1.42, 0.0), '#9fd6f2', { pos: [0, 0.95, 0], linea: 3 }), pieza(G.silueta(vid.map(([x, y]) => [x * 1.045 + 0.04, y]), 1.1, 0), '#9fd6f2', { pos: [0, 0.94, 0], linea: 0 }),
    pieza(G.caja(0.09, 0.62, 1.44, 0.02), c.color, { pos: [-0.28, 1.24, 0], linea: 0 }), pieza(G.caja(4.2, 0.12, 1.6, 0.05), '#2d2840', { pos: [0, 0.36, 0] }),
    ...[-1, 1].map((s) => pieza(G.caja(0.2, 0.045, 0.03, 0.01), oscuro(c.color, 0.6), { pos: [-0.55, 0.78, s * 0.86], linea: 2 })));
  const f = [], b = []; for (const s of [-1, 1]) { f.push(pieza(G.bola(0.13, 14), '#fff3c4', { pos: [2.08, 0.68, s * 0.55], esc: [0.5, 1, 1.2], linea: 3 })); b.push(pieza(G.caja(0.08, 0.17, 0.3, 0.03), '#a32535', { pos: [-2.12, 0.74, s * 0.55], linea: 3 })); }
  const hf = halo('#ffe9a8', 2.2, 0); hf.position.set(2.4, 0.68, 0); const hb = halo('#ff3b4e', 2.0, 0); hb.position.set(-2.35, 0.74, 0); cu.add(...f, ...b, hf, hb);
  if (c.tipo === 'taxi') cu.add(pieza(G.caja(0.5, 0.2, 0.28), P.blanco, { pos: [-0.25, 1.72, 0] })); cu.scale.y = alt;
  const w = [[1.25, 0.72], [1.25, -0.72], [-1.25, 0.72], [-1.25, -0.72]].map(([x, z]) => { const r = rueda(0.36, 0.24); r.position.set(x, 0.36, z); return r; });
  g.add(sombra(2.4, 1.0, 0.4), cu, ...w); g.cuerpo = cu; rodar(g, w);
  g.luces = (v = true) => { hf.fuerza(v ? 0.75 : 0); return g; }; g.frenos = (v = true) => { hb.fuerza(v ? 0.9 : 0); b.forEach((m) => (m.material = pieza(G.bola(0.1), v ? '#ff4557' : '#a32535', { linea: 0 }).material)); return g; };
  return fin(g, op);
}
/** moto({color}) .rodar(d) .luces(v) .inclina(rad) ; .asiento = grupo para montar a alguien */
export function moto(op = {}) {
  const c = { color: P.rojo, ...op }, g = grupo(), w = [0.78, -0.72].map((x) => { const r = rueda(0.34, 0.15, '#c9ccd8'); r.position.set(x, 0.34, 0); return r; }), met = '#b9bccb', osc = '#322c46';
  const hf = halo('#ffe9a8', 1.1, 0); hf.position.set(0.95, 1.0, 0);
  const cu = grupo(pieza(G.silueta([[-0.32, 0], [-0.25, 0.32], [0.18, 0.36], [0.42, 0.16], [0.3, 0]], 0.24, 0.05, true), c.color, { pos: [0.1, 0.68, 0] }), pieza(G.caja(0.78, 0.13, 0.27, 0.06), osc, { pos: [-0.42, 0.88, 0], rot: [0, 0, -0.06] }), pieza(G.silueta([[-0.35, 0], [-0.52, 0.2], [0.1, 0.16], [0.12, 0]], 0.2, 0.04), c.color, { pos: [-0.5, 0.64, 0] }),
    pieza(G.caja(0.4, 0.32, 0.26, 0.05), met, { pos: [0.04, 0.46, 0] }), ...[0, 1, 2].map((i) => pieza(G.caja(0.43, 0.025, 0.29, 0.005), osc, { pos: [0.04, 0.38 + i * 0.08, 0], linea: 0 })),
    pieza(G.cil(0.055, 0.075, 0.95, 14), met, { pos: [-0.52, 0.36, 0.2], rot: [0, 0, Math.PI / 2 + 0.1] }), ...[-1, 1].flatMap((s) => [pieza(G.cil(0.032, 0.032, 0.82, 10), met, { pos: [0.66, 0.68, s * 0.12], rot: [0, 0, 0.33] }), pieza(G.cil(0.03, 0.03, 0.62, 10), osc, { pos: [-0.45, 0.42, s * 0.11], rot: [0, 0, Math.PI / 2 - 0.22] })]),
    pieza(G.cil(0.028, 0.028, 0.72, 10), osc, { pos: [0.5, 1.12, 0], rot: [Math.PI / 2, 0, 0] }), ...[-1, 1].map((s) => pieza(G.cil(0.042, 0.042, 0.15, 10), P.tinta, { pos: [0.48, 1.12, s * 0.34], rot: [Math.PI / 2, 0, 0], linea: 0 })),
    pieza(G.bola(0.135, 18), '#fff3c4', { pos: [0.7, 0.98, 0], esc: [0.8, 1, 1] }), pieza(G.silueta([[-0.36, 0], [-0.26, 0.2], [0.02, 0.29], [0.32, 0.16], [0.36, 0.05], [0.02, 0.2]], 0.15, 0.02, true), c.color, { pos: [0.8, 0.5, 0] }), pieza(G.caja(0.08, 0.11, 0.2, 0.03), '#ff4557', { pos: [-0.98, 0.84, 0], linea: 3 }), hf);
  const asiento = eje([-0.32, 0.03, 0]); cu.add(asiento); g.add(sombra(1.15, 0.35), cu, ...w); Object.assign(g, { asiento, cuerpo: cu }); rodar(g, w);
  g.luces = (v = true) => { hf.fuerza(v ? 0.6 : 0); return g; }; g.inclina = (a) => { g.rotation.z = a; return g; };
  /** monta(p): sienta a una persona en la moto */
  g.monta = (p) => { p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.children[0].visible = false; asiento.add(p); p.pose({ alto: 0.02, piernaD: 78, piernaI: 78, rodillaD: 82, rodillaI: 82, brazoD: 58, brazoI: 58, codoD: 18, codoI: 18, torso: 10 }); return g; };
  return fin(g, op);
}
/** guagua({color}) autobús. .rodar(d) */
export function guagua(op = {}) {
  const c = { color: P.amarillo, ...op }, g = grupo(), w = [[2.2, 1], [2.2, -1], [-2.2, 1], [-2.2, -1]].map(([x, z]) => { const r = rueda(0.46, 0.28); r.position.set(x, 0.46, z); return r; });
  g.add(sombra(3.9, 1.4), pieza(G.caja(7, 2.3, 2.1, 0.22), c.color, { pos: [0, 1.72, 0] }), pieza(G.caja(7.04, 0.22, 2.14, 0.04), oscuro(c.color, 0.6), { pos: [0, 1.15, 0], linea: 3 }), pieza(G.caja(0.1, 1.0, 1.8, 0.04), '#9fd6f2', { pos: [3.48, 2.1, 0] }));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(pieza(G.caja(0.84, 0.72, 0.06, 0.03), '#9fd6f2', { pos: [-2.8 + i * 1.02, 2.15, s * 1.04], linea: 4 })); g.add(...w); rodar(g, w); return fin(g, op);
}

// ================= CIUDAD =================
/** casa({color, ancho, alto, letrero:'COLMADO', puerta, ventanaPrendida}) la fachada mira a cámara (+Z) */
export function casa(op = {}) {
  const c = { color: P.turquesa, ancho: 3, alto: 2.9, fondo: 2.4, prendida: true, ...op }, g = grupo(), z = c.fondo / 2;
  g.add(pieza(G.caja(c.ancho, c.alto, c.fondo, 0.03), c.color, { pos: [0, c.alto / 2, 0] }), pieza(G.caja(c.ancho + 0.36, 0.16, c.fondo + 0.5, 0.02), '#a4a8bd', { pos: [0, c.alto + 0.06, 0.05] }));
  for (let i = 0; i < Math.round(c.ancho * 3.4); i++) g.add(pieza(G.caja(0.05, 0.05, c.fondo + 0.5, 0), '#7f839b', { pos: [-c.ancho / 2 - 0.1 + i * 0.295, c.alto + 0.15, 0.05], linea: 0 }));
  g.add(pieza(G.caja(0.82, 1.75, 0.08, 0.02), oscuro(P.madera, 1), { pos: [c.ancho * 0.24, 0.9, z] }), pieza(G.bola(0.05, 10), P.amarillo, { pos: [c.ancho * 0.24 - 0.28, 0.9, z + 0.07], linea: 2 }));
  const vx = -c.ancho * 0.22, vy = c.alto * 0.58; g.add(pieza(G.caja(0.95, 0.85, 0.06, 0.01), c.prendida ? '#ffdf8a' : '#2b2547', { pos: [vx, vy, z], luz: false }));
  for (let i = 0; i < 5; i++) g.add(pieza(G.caja(0.035, 0.85, 0.03, 0), P.tinta, { pos: [vx - 0.36 + i * 0.18, vy, z + 0.06], linea: 0 })); g.add(pieza(G.caja(0.95, 0.035, 0.03, 0), P.tinta, { pos: [vx, vy, z + 0.06], linea: 0 }));
  if (c.prendida) { const h = halo('#ffc65c', 2, 0.28); h.position.set(vx, vy, z + 0.2); g.add(h); }
  if (c.letrero) { const l = letrero(c.letrero, { ancho: c.ancho * 0.8, fondo: P.rojo }); l.position.set(0, c.alto - 0.24, z + 0.1); g.add(l); }
  return fin(g, op);
}
/** letrero(texto, {ancho, alto, fondo, color}) tablilla plana mirando a cámara */
export function letrero(txt, op = {}) {
  const c = { ancho: 2, alto: 0.44, fondo: P.verde, color: '#fff', ...op }, g = grupo(pieza(G.caja(c.ancho, c.alto, 0.06, 0.02), c.fondo));
  const l = lamina(c.ancho * 0.96, c.alto * 0.9, (x, w, h) => { let t = h * 0.72; x.font = `900 ${t}px Figtree`; t *= Math.min(1, (w * 0.92) / x.measureText(txt).width); x.font = `900 ${t}px Figtree`; x.fillStyle = c.color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h * 0.54); }, 300, { transparente: true }); l.position.z = 0.045; g.add(l); return fin(g, op);
}
/** edificio({color, pisos, ancho, fondo, prendidas:0..1}) */
export function edificio(op = {}) {
  const c = { color: '#3a3566', pisos: 8, ancho: 3, fondo: 3, prendidas: 0.5, ...op }, g = grupo(), h = c.pisos * 1.1 + 0.5; g.alto = h;
  g.add(pieza(G.caja(c.ancho, h, c.fondo, 0.04), c.color, { pos: [0, h / 2, 0] }), pieza(G.caja(c.ancho + 0.2, 0.2, c.fondo + 0.2, 0.03), oscuro(c.color), { pos: [0, h, 0] }));
  const n = Math.max(2, Math.round(c.ancho / 0.75)), on = [], off = []; // ventanas instanciadas: baratas
  for (let p = 0; p < c.pisos; p++) for (let i = 0; i < n; i++) (azar() < c.prendidas ? on : off).push([-c.ancho / 2 + (i + 0.5) * c.ancho / n, 0.95 + p * 1.1]);
  for (const [l, col, luz] of [[on, '#ffd97a', true], [off, oscuro(c.color, 0.55), false]]) { if (!l.length) continue; const m = new THREE.InstancedMesh(G.caja(0.4, 0.62, 0.05, 0), pieza(G.bola(), col, { luz, linea: 0 }).material, l.length); l.forEach(([x, y], i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, y, c.fondo / 2 + 0.01))); g.add(m); }
  return fin(g, op);
}
/** horizonte({n, ancho, z, color}) fila de edificios al fondo */
export function horizonte(op = {}) {
  const c = { n: 13, ancho: 44, z: -16, min: 6, max: 16, colores: ['#231d4a', '#2a2358', '#1f2a56'], prendidas: 0.4, ...op }, g = grupo();
  for (let i = 0; i < c.n; i++) g.add(edificio({ color: elige(c.colores), pisos: Math.round(azar(c.min, c.max)), ancho: c.ancho / c.n * azar(0.85, 1.05), prendidas: c.prendidas, pos: [-c.ancho / 2 + (i + 0.5) * c.ancho / c.n, 0, c.z + azar(-2.5, 2.5)] })); return fin(g, op);
}
/** barrio({n, z}) fila de casas de colores; una es colmado */
export function barrio(op = {}) {
  const c = { n: 9, z: -3.4, letrero: 'COLMADO', ...op }, g = grupo(), cs = ['#2a9d84', '#d45b8a', '#d3a72f', '#4f79d1', '#e0772e', '#8456c9', '#38a35d']; let x = -c.n * 1.62;
  for (let i = 0; i < c.n; i++) { const a = azar(2.7, 3.5); g.add(casa({ color: cs[i % 7], ancho: a, alto: azar(2.5, 3.3), prendida: azar() < 0.6, letrero: i === (c.n >> 1) + 1 ? c.letrero : null, pos: [x + a / 2, 0, c.z] })); x += a + 0.12; } return fin(g, op);
}
/** calle({largo, carriles}) corre a lo largo de X. .avanza(d) mueve las rayas */
export function calle(op = {}) {
  const c = { largo: 90, ancho: 4.6, color: '#37324f', ...op }, g = grupo(), r = grupo(), n = Math.round(c.largo / 2.4);
  g.add(pieza(G.plano(c.largo, c.ancho), c.color, { rot: [-Math.PI / 2, 0, 0], pos: [0, 0.004, 0], linea: 0 }));
  const m = new THREE.InstancedMesh(G.caja(1.1, 0.01, 0.13, 0), pieza(G.bola(), '#f2d98a', { linea: 0 }).material, n); for (let i = 0; i < n; i++) m.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i - n / 2) * 2.4, 0.01, 0)); r.add(m); m.frustumCulled = false;
  for (const s of [-1, 1]) g.add(pieza(G.caja(c.largo, 0.16, 0.9, 0.02), '#6d6885', { pos: [0, 0.08, s * (c.ancho / 2 + 0.45)] })); g.add(r); g.avanza = (d) => { r.position.x = -(((d % 2.4) + 2.4) % 2.4); return g; }; return fin(g, op);
}
/** poste({farol:true, alto}) con farol y rayo de luz. .luz(0..1) */
export function poste(op = {}) {
  const c = { alto: 5.4, farol: true, lado: -1, ...op }, g = grupo(), s = c.lado; g.add(sombra(0.4, 0.3), pieza(G.cil(0.09, 0.12, c.alto, 12), P.madera, { pos: [0, c.alto / 2, 0] }), pieza(G.caja(1.6, 0.12, 0.12, 0.02), P.madera, { pos: [0, c.alto - 0.3, 0] }), ...[-0.7, -0.35, 0.35, 0.7].map((x) => pieza(G.cil(0.04, 0.05, 0.14, 8), '#c9ccd8', { pos: [x, c.alto - 0.17, 0], linea: 3 })), pieza(G.cil(0.17, 0.17, 0.5, 14), '#9aa0b4', { pos: [-s * 0.3, c.alto - 0.85, 0] }));
  if (c.farol) { const y = c.alto - 1.05, x = s * 1.25, h = halo('#ffb54a', 3.4, 0.55), r = rayo('#ffcf7a', y - 0.1, 1.5, 0.32); g.add(pieza(G.tubo([[0, y - 0.35, 0], [s * 0.55, y + 0.12, 0], [x, y + 0.1, 0]], 0.035), '#5b5f78', { linea: 4 }), pieza(G.cil(0.12, 0.27, 0.17, 16), '#4a4e66', { pos: [x, y + 0.03, 0] }), pieza(G.bola(0.15, 14), '#fff1bd', { pos: [x, y - 0.05, 0], esc: [1, 0.5, 1], luz: true })); h.position.set(x, y - 0.1, 0.1); r.position.set(x, y - 0.1, 0); g.add(h, r); g.luz = (k) => { h.fuerza(0.55 * k); r.fuerza(0.32 * k); return g; }; }
  return fin(g, op);
}
/** cable([x,y,z],[x,y,z], comba) */
export const cable = (a, b, comba = 0.5, grosor = 0.02) => pieza(G.tubo(Array.from({ length: 13 }, (_, i) => { const k = i / 12; return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k) - comba * 4 * k * (1 - k), mezcla(a[2], b[2], k)]; }), grosor, 40), '#120d22', { linea: 0 });
/** semaforo() .prende('rojo'|'amarillo'|'verde') */
export function semaforo(op = {}) {
  const g = grupo(sombra(0.3, 0.25), pieza(G.cil(0.07, 0.09, 3, 12), '#555a72', { pos: [0, 1.5, 0] }), pieza(G.caja(0.5, 1.35, 0.4, 0.08), '#2b2740', { pos: [0, 3.4, 0] })), l = {}; const cs = { rojo: ['#ff4557', 3.82], amarillo: ['#ffc62e', 3.4], verde: ['#3ddc84', 2.98] };
  for (const k in cs) { const p = pieza(G.bola(0.155, 16), oscuro(cs[k][0], 0.28), { pos: [0, cs[k][1], 0.2], esc: [1, 1, 0.4], linea: 3 }), h = halo(cs[k][0], 1.5, 0); h.position.set(0, cs[k][1], 0.4); g.add(p, h); l[k] = [p, h, cs[k][0]]; }
  g.prende = (q) => { for (const k in l) { l[k][0].material = pieza(G.bola(0.1), k === q ? l[k][2] : oscuro(l[k][2], 0.28), { linea: 0 }).material; l[k][1].fuerza(k === q ? 0.7 : 0); } return g; }; return fin(g.prende('rojo'), op);
}
/** arbol({color}) y palma() */
export function arbol(op = {}) { const c = { color: '#2f9e5e', ...op }; return fin(grupo(sombra(0.9, 0.6), pieza(G.cil(0.12, 0.17, 1.5, 12), P.madera, { pos: [0, 0.75, 0] }), ...[[0, 2.2, 0, 0.8], [-0.55, 1.8, 0.1, 0.55], [0.55, 1.85, 0.1, 0.58], [0.1, 1.75, 0.45, 0.5]].map(([x, y, z, r]) => pieza(G.bola(r, 18), c.color, { pos: [x, y, z] }))), op); }
export function palma(op = {}) { const g = grupo(sombra(0.7, 0.5), pieza(G.tubo([[0, 0, 0], [0.12, 1.4, 0], [0.4, 3.1, 0]], 0.11), '#9a6b42')); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const h = pieza(G.silueta([[0, 0], [0.5, 0.24], [1.15, 0.1], [1.6, -0.5], [1.05, -0.12], [0.5, 0.0]], 0.05, 0.02, true), i % 2 ? '#2f9e5e' : '#278a50', { pos: [0.4, 3.1, 0] }); h.rotation.y = a; g.add(h); } g.add(...[0, 1, 2].map((i) => pieza(G.bola(0.12, 12), '#7a4f33', { pos: [0.4 + Math.cos(i * 2.1) * 0.15, 2.98, Math.sin(i * 2.1) * 0.15] }))); return fin(g, op); }
export function luna(op = {}) { const c = { r: 1, ...op }, h = halo('#cfc4ff', c.r * 5, 0.35), g = grupo(h, pieza(G.silueta(Array.from({ length: 24 }, (_, i) => { const k = i / 12; return k <= 1 ? [-Math.sin(k * Math.PI), Math.cos(k * Math.PI)] : [-Math.sin((2 - k) * Math.PI) * 0.45, Math.cos((2 - k) * Math.PI)]; }).filter((_, i) => i !== 12), 0.1, 0.02), '#fdf0c4', { esc: c.r, luz: true })); g.children[1].position.x = c.r * 0.5; return fin(g, op); }
export const sol = (op = {}) => fin(grupo(halo('#ffe39a', 6, 0.7), pieza(G.bola(op.r ?? 1, 24), '#ffd75e', { luz: true })), op);
export function nube(op = {}) { return fin(grupo(...[[0, 0, 0.6], [0.7, -0.08, 0.45], [-0.7, -0.1, 0.48], [0.25, 0.3, 0.45], [-0.3, 0.26, 0.4]].map(([x, y, r]) => pieza(G.bola(r, 18), op.color ?? '#ffffff', { pos: [x, y, 0], esc: [1.1, 0.85, 0.7] }))), op); }

// ================= INTERIOR =================
/** puerta({color}) mira a cámara. .abre(0..1). Hueco de 1×2.1 m */
export function puerta(op = {}) {
  const c = { color: '#b8673a', ...op }, h = eje([-0.48, 0, 0], pieza(G.caja(0.96, 2.06, 0.07, 0.02), c.color, { pos: [0.48, 1.03, 0] }), ...[0.55, 1.5].map((y) => pieza(G.caja(0.62, 0.66, 0.09, 0.03), oscuro(c.color, 0.85), { pos: [0.48, y, 0], linea: 3 })), pieza(G.bola(0.055, 12), P.amarillo, { pos: [0.86, 1.02, 0.08] }));
  const g = grupo(h, ...[-0.56, 0.56].map((x) => pieza(G.caja(0.13, 2.2, 0.2, 0.02), '#f3e8d2', { pos: [x, 1.1, 0] })), pieza(G.caja(1.25, 0.14, 0.2, 0.02), '#f3e8d2', { pos: [0, 2.22, 0] })); g.abre = (k) => { h.rotation.y = -k * 1.75; return g; }; return fin(g, op);
}
/** habitacion({pared, piso, ancho, fondo, ventana, puerta}) caja abierta hacia cámara. .puerta si tiene */
export function habitacion(op = {}) {
  const c = { pared: '#6b5bb8', piso: '#a4704a', ancho: 5.2, alto: 3.2, fondo: 4, ventana: true, noche: true, ...op }, g = grupo(), z = -c.fondo / 2, a = c.ancho;
  const pared = pieza(G.caja(a, c.alto, 0.12, 0), c.pared, { pos: [0, c.alto / 2, z - 0.06] }); g.add(pared, ...[-1, 1].map((s) => pieza(G.caja(0.12, c.alto, c.fondo, 0), oscuro(c.pared, 0.86), { pos: [s * (a / 2 + 0.06), c.alto / 2, 0] })), pieza(G.caja(a + 0.24, 0.12, c.fondo, 0), c.piso, { pos: [0, -0.06, 0] }), pieza(G.caja(a, 0.16, 0.05, 0.01), '#f3e8d2', { pos: [0, 0.08, z + 0.03], linea: 3 }));
  for (let i = 1; i < 7; i++) g.add(pieza(G.caja(a, 0.006, 0.025, 0), oscuro(c.piso, 0.75), { pos: [0, 0.002, z + i * c.fondo / 7], linea: 0 }));
  if (c.ventana) { const v = grupo(pieza(G.caja(1.3, 1.2, 0.08, 0.02), '#f3e8d2'), pieza(G.caja(1.1, 1.0, 0.1, 0), c.noche ? '#1d2a66' : '#8fd0f5', { linea: 2 }), pieza(G.caja(0.06, 1.0, 0.13, 0), '#f3e8d2', { linea: 0 }), pieza(G.caja(1.1, 0.06, 0.13, 0), '#f3e8d2', { linea: 0 }), pieza(G.bola(0.11, 14), c.noche ? '#fdf0c4' : '#ffd75e', { pos: [0.3, 0.26, 0.05], luz: true, esc: [1, 1, 0.2] })); v.position.set(typeof c.ventana === 'number' ? c.ventana : -a * 0.24, 1.95, z + 0.04); g.add(v); }
  if (c.puerta !== undefined) { const p = puerta(); p.position.set(c.puerta === true ? a * 0.26 : c.puerta, 0, z + 0.06); g.add(pieza(G.caja(1.0, 2.1, 0.02, 0), '#120d22', { pos: [p.position.x, 1.05, z + 0.02], linea: 0 }), p); g.puerta = p; } return fin(g, op);
}
/** cama({color}) cabecera a la izquierda, a lo largo de X */
export const cama = (op = {}) => { const c = op.color ?? P.azul; return fin(grupo(pieza(G.caja(2.1, 0.3, 1.3, 0.04), P.madera, { pos: [0, 0.27, 0] }), pieza(G.caja(0.14, 1.05, 1.36, 0.05), P.madera, { pos: [-1.08, 0.55, 0] }), pieza(G.caja(2.02, 0.24, 1.24, 0.1), P.blanco, { pos: [0, 0.52, 0] }), pieza(G.caja(1.35, 0.27, 1.32, 0.1), c, { pos: [0.36, 0.55, 0] }), pieza(G.caja(0.42, 0.18, 0.8, 0.08), P.blanco, { pos: [-0.75, 0.7, 0] })), op); };
export const sofa = (op = {}) => { const c = op.color ?? P.naranja, o = oscuro(c, 0.88); return fin(grupo(pieza(G.caja(2.1, 0.42, 0.85, 0.1), c, { pos: [0, 0.32, 0] }), pieza(G.caja(2.1, 0.75, 0.26, 0.12), o, { pos: [0, 0.72, -0.35] }), ...[-1, 1].map((s) => pieza(G.caja(0.27, 0.66, 0.88, 0.12), o, { pos: [s * 1.05, 0.44, 0] })), ...[-0.46, 0.46].map((x) => pieza(G.caja(0.88, 0.16, 0.72, 0.07), c, { pos: [x, 0.58, 0.04] }))), op); };
export const mesa = (op = {}) => { const a = op.ancho ?? 1.2, h = op.alto ?? 0.72; return fin(grupo(pieza(G.caja(a, 0.08, 0.65, 0.03), op.color ?? P.madera, { pos: [0, h, 0] }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => pieza(G.cil(0.035, 0.03, h, 8), oscuro(op.color ?? P.madera), { pos: [x * (a / 2 - 0.09), h / 2, z * 0.25] }))), op); };
export const nevera = (op = {}) => { const h = eje([-0.42, 1.0, 0.36], pieza(G.caja(0.84, 1.22, 0.09, 0.03), op.color ?? '#dfe6f2', { pos: [0.42, -0.36, 0.04] }), pieza(G.caja(0.05, 0.45, 0.06, 0.02), P.gris, { pos: [0.74, -0.2, 0.12] })), l = halo('#eaf6ff', 2.4, 0); l.position.set(0, 0.8, 0.6); const g = grupo(pieza(G.caja(0.88, 1.9, 0.72, 0.06), op.color ?? '#dfe6f2', { pos: [0, 0.95, 0] }), pieza(G.caja(0.84, 0.5, 0.08, 0.03), op.color ?? '#dfe6f2', { pos: [0, 1.6, 0.4] }), pieza(G.caja(0.74, 1.1, 0.04, 0), '#fffbe6', { pos: [0, 0.65, 0.35], luz: true }), h, l); g.abre = (k) => { h.rotation.y = -k * 1.8; l.fuerza(k * 0.7); return g; }; return fin(g, op); };
export const lampara = (op = {}) => { const h = halo('#ffc65c', 2.6, 0.5); h.position.y = 1.5; const g = grupo(sombra(0.3, 0.2), pieza(G.cil(0.17, 0.2, 0.05, 18), '#4a4e66', { pos: [0, 0.03, 0] }), pieza(G.cil(0.022, 0.022, 1.4, 8), '#4a4e66', { pos: [0, 0.7, 0], linea: 3 }), pieza(G.cil(0.15, 0.28, 0.32, 20), '#ffe2a0', { pos: [0, 1.5, 0] }), h); g.luz = (k) => { h.fuerza(0.5 * k); return g; }; return fin(g, op); };

// ================= OBJETOS =================
/** telefono({color}) de pie, pantalla hacia +Z, 1.0×2.0 (agrándalo con esc). .pantalla(fn(ctx,w,h)) .vibrar(t, fuerza) */
export function telefono(op = {}) {
  const g = grupo(), n = grupo(pieza(G.caja(1.06, 2.1, 0.13, 0.065), op.color ?? '#a79fd8')); const l = lamina(0.94, 1.96, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5b3fd0'); q.addColorStop(1, '#ff5fa2'); x.fillStyle = q; x.fillRect(0, 0, w, h); }, 360); l.position.z = 0.068; n.add(l, pieza(G.caja(0.28, 0.05, 0.02, 0.01), '#0d0a18', { pos: [0, 0.9, 0.072], linea: 0 }), pieza(G.caja(0.04, 0.28, 0.05, 0.01), '#7d74b5', { pos: [0.545, 0.35, 0], linea: 3 })); n.position.y = 1.05; g.add(n); g.nucleo = n;
  g.pantalla = (f) => { l.pinta(f); return g; }; g.vibrar = (t, f = 1) => { n.position.x = onda(t, 21) * 0.035 * f; n.rotation.z = onda(t, 17) * 0.035 * f; return g; }; return fin(g, op);
}
/** pantallas listas para telefono().pantalla(...) */
export const PANTALLAS = {
  bloqueo: (hora = '9:41', aviso) => (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2b1c78'); q.addColorStop(1, '#a13c9b'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `900 ${w * 0.27}px Figtree`; x.fillText(hora, w / 2, h * 0.25); if (aviso) { x.fillStyle = 'rgba(255,255,255,.93)'; x.beginPath(); x.roundRect(w * 0.06, h * 0.36, w * 0.88, h * 0.13, 22); x.fill(); x.fillStyle = '#2fae74'; x.beginPath(); x.arc(w * 0.18, h * 0.425, w * 0.065, 0, 7); x.fill(); x.fillStyle = '#17122b'; x.textAlign = 'left'; x.font = `800 ${w * 0.074}px Figtree`; x.fillText(aviso, w * 0.29, h * 0.437, w * 0.6); } },
  chat: (nombre, msgs = []) => (x, w, h) => { x.fillStyle = '#17122f'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2350'; x.fillRect(0, 0, w, h * 0.13); x.fillStyle = '#2ed3c0'; x.beginPath(); x.arc(w * 0.13, h * 0.085, w * 0.055, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = `800 ${w * 0.07}px Figtree`; x.fillText(nombre, w * 0.23, h * 0.097); let y = h * 0.19; for (const m of msgs) { const mio = m[0] === '>'; const s = mio ? m.slice(1) : m; x.font = `800 ${w * 0.066}px Figtree`; const lw = Math.min(w * 0.8, x.measureText(s).width + w * 0.1); x.fillStyle = mio ? '#2fae74' : '#3b3370'; x.beginPath(); x.roundRect(mio ? w * 0.95 - lw : w * 0.05, y, lw, h * 0.07, 16); x.fill(); x.fillStyle = '#fff'; x.fillText(s, (mio ? w * 0.95 - lw : w * 0.05) + w * 0.05, y + h * 0.046, lw - w * 0.09); y += h * 0.09; } },
  vacia: () => (x, w, h) => { x.fillStyle = '#100b22'; x.fillRect(0, 0, w, h); },
};
/** tenis({color}) un zapato de 1 m de largo para primeros planos */
export const tenis = (op = {}) => { const c = op.color ?? P.rojo; return fin(grupo(pieza(G.silueta([[-0.5, 0.1], [-0.52, 0.55], [-0.4, 0.66], [-0.12, 0.6], [0.06, 0.42], [0.36, 0.3], [0.54, 0.2], [0.55, 0.1]], 0.28, 0.05, true), P.blanco), pieza(G.caja(1.16, 0.12, 0.42, 0.05), P.blanco, { pos: [0.02, 0.06, 0] }), pieza(G.caja(1.17, 0.04, 0.43, 0.01), c, { pos: [0.02, 0.05, 0], linea: 0 }), pieza(G.silueta([[-0.53, 0.12], [-0.55, 0.5], [-0.36, 0.42], [-0.3, 0.12]], 0.36, 0.02), c), pieza(G.silueta([[-0.2, 0.18], [-0.16, 0.42], [0.04, 0.32], [0.18, 0.18]], 0.375, 0.01), c, { linea: 3 }), ...[0, 1, 2, 3].map((i) => pieza(G.cil(0.018, 0.018, 0.24, 8), P.blanco, { pos: [-0.06 + i * 0.1, 0.59 - i * 0.075, 0], rot: [Math.PI / 2, 0, 0], linea: 3 }))), op); };
/** cerebro() .late(t) ; .zonas = {frente, centro, atras} para colorear */
export function cerebro(op = {}) {
  const c = op.color ?? '#ff9db0', g = grupo(), n = grupo(); const b = [[0.42, 0.62, 0.3, 0.32], [0.12, 0.86, 0.28, 0.36], [-0.28, 0.84, 0.28, 0.36], [-0.56, 0.56, 0.26, 0.33], [-0.12, 0.5, 0.34, 0.4], [0.28, 0.4, 0.34, 0.28]]; const z = [];
  for (const s of [-1, 1]) for (const [x, y, zz, r] of b) { const p = pieza(G.bola(r, 20), c, { pos: [x, y, s * zz * 0.78] }); z.push(p); n.add(p); for (let i = 0; i < 2; i++) n.add(pieza(G.dona(r * 0.72, 0.026, 18, 2.2), oscuro(c, 0.72), { pos: [x, y, s * (zz * 0.78 + r * 0.66)], rot: [0, 0, i * 2.6 + x * 4], linea: 0 })); }
  n.add(pieza(G.bola(0.25, 18), oscuro(c, 0.86), { pos: [-0.5, 0.2, 0], esc: [1.1, 0.75, 1.3] }), pieza(G.capsula(0.1, 0.25), oscuro(c, 0.86), { pos: [-0.2, 0.05, 0], rot: [0, 0, -0.3] })); g.add(n);
  g.zona = (i, color) => { for (const k of [i, i + b.length]) z[k].material = pieza(G.bola(0.1), color ?? c, { linea: 0 }).material; return g; }; g.late = (t, hz = 1) => { n.scale.setScalar(1 + Math.max(0, onda(t, hz)) * 0.05); return g; }; return fin(g, op);
}
export const bombillo = (op = {}) => { const h = halo('#ffd84d', 3, 0), b = pieza(G.bola(0.36, 22), '#8d88a6', { pos: [0, 0.75, 0] }), g = grupo(h, b, pieza(G.cil(0.23, 0.17, 0.22, 16), '#8d88a6', { pos: [0, 0.42, 0] }), ...[0, 1, 2].map((i) => pieza(G.cil(0.17, 0.17, 0.07, 16), P.gris, { pos: [0, 0.28 - i * 0.085, 0], linea: 3 }))); h.position.y = 0.75; g.prende = (k) => { h.fuerza(k * 0.9); b.material = pieza(G.bola(0.1), k > 0.4 ? '#ffe15a' : '#8d88a6', { linea: 0 }).material; return g; }; return fin(g, op); };
export const reloj = (op = {}) => { const m = pieza(G.caja(0.07, 0.62, 0.04, 0.02), P.tinta, { pos: [0, 0.28, 0], linea: 0 }), H = pieza(G.caja(0.09, 0.42, 0.04, 0.02), P.tinta, { pos: [0, 0.18, 0], linea: 0 }), em = eje([0, 1, 0.13], m), eh = eje([0, 1, 0.11], H), g = grupo(pieza(G.cil(1, 1, 0.16, 36), op.color ?? P.rojo, { pos: [0, 1, 0], rot: [Math.PI / 2, 0, 0] }), pieza(G.cil(0.84, 0.84, 0.18, 36), P.crema, { pos: [0, 1, 0], rot: [Math.PI / 2, 0, 0], linea: 3 }), em, eh); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(pieza(G.caja(0.05, i % 3 ? 0.07 : 0.14, 0.03, 0), P.tinta, { pos: [Math.sin(a) * 0.7, 1 + Math.cos(a) * 0.7, 0.1], rot: [0, 0, -a], linea: 0 })); } g.hora = (h) => { em.rotation.z = -(h % 1) * Math.PI * 2; eh.rotation.z = -(h / 12) * Math.PI * 2; return g; }; return fin(g, op); };
export const vela = (op = {}) => { const f = grupo(pieza(G.bola(0.075, 14), '#ffb52e', { esc: [0.8, 1.7, 0.8], linea: 3 }), pieza(G.bola(0.04, 12), '#fff3b0', { pos: [0, -0.03, 0.05], esc: [0.8, 1.5, 0.6], linea: 0 })), h = halo('#ffb04a', 2.2, 0.6); f.position.y = h.position.y = 0.66; const g = grupo(pieza(G.cil(0.13, 0.14, 0.45, 18), P.crema, { pos: [0, 0.225, 0] }), pieza(G.cil(0.012, 0.012, 0.1, 6), P.tinta, { pos: [0, 0.5, 0], linea: 0 }), f, h); g.arde = (t, k = 1) => { f.visible = k > 0.02; f.scale.set(k, k * (1 + onda(t, 3.1) * 0.1), k); f.rotation.z = onda(t, 1.7) * 0.08; h.fuerza(k * (0.55 + onda(t, 4.3) * 0.05)); return g; }; return fin(g, op); };
export const corazon = (op = {}) => fin(grupo(pieza(G.silueta([[0, -0.75], [-0.72, 0.02], [-0.72, 0.5], [-0.36, 0.7], [0, 0.42], [0.36, 0.7], [0.72, 0.5], [0.72, 0.02]], 0.28, 0.1, true), op.color ?? P.rojo, { pos: [0, 0.8, 0] })), op);
/** flecha3d({color}) apunta a +X, 1 m */
export const flecha3d = (op = {}) => fin(grupo(pieza(G.silueta([[-0.5, -0.12], [0.1, -0.12], [0.1, -0.32], [0.55, 0], [0.1, 0.32], [0.1, 0.12], [-0.5, 0.12]], 0.16, 0.03), op.color ?? P.amarillo)), op);
/** signo({color}) interrogación 3D de ~1.6 m */
export const signo = (op = {}) => { const c = op.color ?? P.amarillo; return fin(grupo(pieza(G.tubo([[-0.38, 1.25, 0], [-0.3, 1.52, 0], [0, 1.64, 0], [0.33, 1.48, 0], [0.34, 1.16, 0], [0.06, 0.92, 0], [0, 0.55, 0]], 0.13, 40), c), ...[[-0.38, 1.25], [0, 0.55]].map(([x, y]) => pieza(G.bola(0.13, 14), c, { pos: [x, y, 0], linea: 0 })), pieza(G.bola(0.17, 18), c, { pos: [0, 0.17, 0] })), op); };
export const llaves = (op = {}) => fin(grupo(pieza(G.dona(0.16, 0.03), P.gris, { pos: [0, 0.5, 0] }), pieza(G.dona(0.11, 0.045), P.amarillo, { pos: [0, 0.27, 0] }), pieza(G.caja(0.07, 0.36, 0.045, 0.01), P.amarillo, { pos: [0, 0.0, 0] }), pieza(G.caja(0.12, 0.05, 0.045, 0.01), P.amarillo, { pos: [0.06, -0.1, 0], linea: 3 }), pieza(G.caja(0.09, 0.05, 0.045, 0.01), P.amarillo, { pos: [0.05, -0.01, 0], linea: 3 })), op);
export const taza = (op = {}) => fin(grupo(pieza(G.cil(0.2, 0.17, 0.36, 20), op.color ?? P.blanco, { pos: [0, 0.18, 0] }), pieza(G.cil(0.17, 0.17, 0.01, 20), '#5b3520', { pos: [0, 0.36, 0], linea: 0 }), pieza(G.dona(0.1, 0.028), op.color ?? P.blanco, { pos: [0.24, 0.19, 0] })), op);
export const libro = (op = {}) => fin(grupo(pieza(G.caja(0.7, 0.14, 0.95, 0.02), op.color ?? P.azul, { pos: [0, 0.07, 0] }), pieza(G.caja(0.68, 0.09, 0.93, 0), P.crema, { pos: [0.03, 0.07, 0.02], linea: 0 })), op);
export const jaula = (op = {}) => { const g = grupo(pieza(G.cil(0.62, 0.66, 0.12, 28), P.amarillo, { pos: [0, 0.06, 0] }), pieza(G.dona(0.13, 0.03), P.amarillo, { pos: [0, 2.12, 0] })); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(pieza(G.tubo([[Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6], [Math.cos(a) * 0.6, 1.3, Math.sin(a) * 0.6], [Math.cos(a) * 0.4, 1.8, Math.sin(a) * 0.4], [0, 2.0, 0]], 0.018), P.amarillo, { linea: 2.5 })); } return fin(g, op); };
/** rama({largo}) percha horizontal, su parte de arriba queda en y=0 */
export const rama = (op = {}) => { const l = op.largo ?? 6; return fin(grupo(pieza(G.tubo([[-l / 2, -0.16, 0], [-l / 6, -0.08, 0], [l / 6, -0.11, 0], [l / 2, 0.05, 0]], 0.09, 30), P.madera), ...[-0.38, 0.12, 0.42].map((k, i) => pieza(G.silueta([[0, 0], [0.14, 0.14], [0.42, 0.1], [0.55, 0], [0.38, -0.08], [0.12, -0.08]], 0.03, 0.015, true), i % 2 ? '#2f9e5e' : '#48b86f', { pos: [k * l, -0.02, 0.05], rot: [0, 0, 0.8 + i * 0.7] }))), op); };

// ================= PARTÍCULAS Y EFECTOS =================
/** lluvia de partículas. tipo: 'lluvia'|'nieve'|'polvo'|'confeti'. Llama .cae(t) */
export function particulas(tipo = 'polvo', op = {}) {
  const c = { n: 90, area: [9, 9, 5], centro: [0, 4, 0], ...op }, e = { lluvia: [G.caja(0.018, 0.4, 0.018, 0), ['#a9c4ff'], -9], nieve: [G.bola(0.045, 8), ['#ffffff'], -0.9], polvo: [G.bola(0.028, 8), ['#ffe3a1'], 0.25], confeti: [G.caja(0.12, 0.07, 0.01, 0), [P.amarillo, P.rosa, P.turquesa, P.azul], -1.7] }[tipo];
  const g = grupo(), [ax, ay, az] = c.area, it = e[1].map((k) => { const m = new THREE.InstancedMesh(e[0], pieza(G.bola(), k, { luz: true, linea: 0 }).material, Math.ceil(c.n / e[1].length)); m.frustumCulled = false; m.p = Array.from({ length: m.count }, () => [azar(-ax / 2, ax / 2), azar(ay), azar(-az / 2, az / 2), azar(6.28), azar(0.7, 1.3)]); g.add(m); return m; }), M = new THREE.Object3D();
  g.position.set(...c.centro); g.cae = (t) => { it.forEach((m) => { m.p.forEach(([x, y, z, f, v], i) => { const q = (((y + e[2] * v * t) % ay) + ay) % ay - ay / 2; M.position.set(x + (tipo === 'lluvia' ? 0 : Math.sin(t * v + f) * 0.25), q, z); M.rotation.set(tipo === 'confeti' ? t * 4 * v + f : 0, tipo === 'confeti' ? t * 3 * v : 0, tipo === 'lluvia' ? -0.12 : f); M.updateMatrix(); m.setMatrixAt(i, M.matrix); }); m.instanceMatrix.needsUpdate = true; }); return g; }; return g;
}
/** humo/polvo que sale de un punto hacia -X. .sopla(t, fuerza 0..1) */
export function humo(op = {}) { const c = { n: 9, color: '#cfc9e6', tam: 0.22, largo: 1.8, ...op }, g = grupo(), b = Array.from({ length: c.n }, (_, i) => { const m = new THREE.Mesh(G.bola(c.tam, 12), new THREE.MeshBasicMaterial({ color: c.color, transparent: true, depthWrite: false })); m.f = i / c.n; m.dy = azar(-0.1, 0.35); g.add(m); return m; }); g.sopla = (t, f = 1) => { b.forEach((m) => { const k = (t * 1.6 + m.f) % 1; m.position.set(-k * c.largo, k * (0.35 + m.dy), m.dy * 0.5); m.scale.setScalar(0.35 + k * 1.3); m.material.opacity = (1 - k) * 0.55 * f; }); return g; }; return fin(g, op); }
/** ondas concéntricas (sonido, vibración). .emite(t, fuerza) ; mira a cámara */
export function ondas(op = {}) { const c = { n: 3, color: P.amarillo, r: 1.6, ...op }, g = grupo(), a = Array.from({ length: c.n }, (_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: c.color, transparent: true, side: 2, depthWrite: false })); m.f = i / c.n; g.add(m); return m; }); g.emite = (t, f = 1) => { a.forEach((m) => { const k = (t * 0.9 + m.f) % 1; m.scale.setScalar(0.3 + k * c.r); m.material.opacity = (1 - k) * f; }); return g; }; return fin(g, op); }
/** rastro de velocidad: rayas horizontales que pasan. .pasa(t, fuerza) */
export function rayas(op = {}) { const c = { n: 16, area: [12, 4], vel: 16, color: '#ffffff', ...op }, g = grupo(), b = Array.from({ length: c.n }, () => { const m = new THREE.Mesh(G.caja(1.4, 0.025, 0.01, 0), new THREE.MeshBasicMaterial({ color: c.color, transparent: true, opacity: 0.4 })); m.d = [azar(c.area[0]), azar(c.area[1]), azar(0.7, 1.4)]; m.position.z = azar(-1, 1.5); g.add(m); return m; }); g.pasa = (t, f = 1) => { b.forEach((m) => { m.position.x = c.area[0] / 2 - ((m.d[0] + t * c.vel * m.d[2]) % c.area[0]); m.position.y = m.d[1]; m.material.opacity = 0.4 * f; }); return g; }; return fin(g, op); }
