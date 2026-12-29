import * as M from 'motor/modelos.js';
import { PALETA as P, G, THREE, pieza, halo, suave, lineal, rebote, golpe, entre, onda, mezcla, grupo } from 'motor/nucleo.js';

const COL = [P.rojo, P.azul, P.turquesa, P.naranja, P.morado, P.verde, P.rosa, '#e9e4f5'], TIPO = ['sedan', 'jeepeta', 'sedan', 'taxi', 'sedan', 'jeepeta'];
const carro = (i, op = {}) => M.carro({ color: COL[i % 8], tipo: TIPO[i % 6] === 'taxi' ? 'taxi' : TIPO[i % 6], ...(TIPO[i % 6] === 'taxi' ? { color: P.amarillo } : {}), ...op });
const ciudad = (e, c = 'azulnoche') => { e.cielo(c); e.piso('#1a1f45'); e.pon(M.horizonte({ z: -20 })); };
// anillo de N carros. ang(i,t) devuelve el ángulo de cada uno; el sentido de marcha es antihorario
const anillo = (e, N = 22, R = 7.2) => {
  e.piso('#24315e'); for (const [r, c, y] of [[R + 1.35, '#cfd3e6', 0.006], [R + 1.2, '#3b3750', 0.012], [R - 1.2, '#cfd3e6', 0.018], [R - 1.35, '#2f7d5a', 0.024]]) { const m = e.pon(pieza(G.cil(r, r, 0.01, 72), c, { pos: [0, y, 0], linea: 0 })); }
  const cs = Array.from({ length: N }, (_, i) => e.pon(carro(i, { esc: 0.36 })));
  return { cs, pon: (i, a) => { cs[i].position.set(Math.cos(a) * R, 0.03, -Math.sin(a) * R); cs[i].rotation.y = a + Math.PI / 2; cs[i].rodar(a * R / 0.36); }, R };
};
const frenaA = (c, v) => { if (c._f !== v) { c.frenos(v); c._f = v; } };

export default {
  gancho(e) {
    ciudad(e); e.pon(M.calle({ ancho: 7 })); const cs = [-9.6, -4.8, 0].map((x, i) => e.pon(carro(i + 0, { pos: [x, 0, 1.4] }))), otros = [-7, -2.2].map((x, i) => e.pon(carro(i + 3, { pos: [x, 0, -1.4] }))), tl = e.cuando('llegas'), tn = e.cuando('nada'); [...cs, ...otros].forEach((c) => frenaA(c, true));
    return (t, ui) => {
      const d = suave(t, tl - 0.3, tn + 0.8) * 3.2; cs.forEach((c, i) => { c.cuerpo.rotation.z = golpe(t, 0.1 + i * 0.3, 0.5) * 0.02; }); frenaA(cs[2], t < tl - 0.3); cs[2].position.x = d; cs[2].rodar(d); cs[2].luces(true);
      ui.globo('¡PIIII!', { t, desde: 0.1, hasta: 1.6, x: 330, y: 640, px: 400, py: 830 }); ui.sello('NADA', { t, desde: tn, y: 1420, tam: 130 }); e.tiembla(t, tn + 0.15, 0.05);
      e.tomas(t, [[0, ...e.vista({ centro: [-4.2, 1.5, 0], ancho: 9, giro: 20, alza: 12 })], [tl - 0.4, ...e.vista({ centro: [-3, 1.5, 0], ancho: 8, giro: 10, alza: 10 })], [tn, ...e.vista({ centro: [4.2, 1.5, 0], ancho: 7.5, giro: -14, alza: 10 })], [e.dur, ...e.vista({ centro: [4.4, 1.5, 0], ancho: 7, giro: -16, alza: 10 })]]);
    };
  },
  quien(e) {
    ciudad(e); e.pon(M.calle({ ancho: 6 })); const s = e.pon(M.signo({ pos: [0, 0.2, 0], esc: 1.9 })), T = ['choque', 'policía', 'hoyo'].map((w) => e.cuando(w)), tq = e.cuando('quién'), c = e.pon(carro(0, { pos: [-3.2, 0, -0.6] }));
    return (t, ui) => { c.position.x = -4 + t * 0.25; s.scale.setScalar(1.9 * rebote(t, tq - 0.1, 0.6) + 1e-4); s.rotation.y = onda(t, 0.4) * 0.5; ['choque', 'policía', 'hoyo'].forEach((w, i) => ui.etiqueta(w, { t, desde: T[i] - 0.05, hasta: tq, x: 540, y: 720 + i * 125, tam: 58, icono: 'x', color: P.rojo, tachar: T[i] + 0.15 })); e.tiembla(t, tq, 0.08); e.tomas(t, [[0, ...e.vista({ centro: [0, 2, 0], ancho: 6.4 })], [e.dur, ...e.vista({ centro: [0, 1.9, 0], ancho: 4.8 })]]); };
  },
  pista(e) {
    e.cielo('dia'); const A = anillo(e), t1 = e.cuando('22'), t2 = e.cuando('ir'), t3 = e.cuando('30');
    return (t, ui) => { const g = Math.max(0, t - t2 + 0.3) * 0.42; A.cs.forEach((c, i) => { A.pon(i, (i / 22) * Math.PI * 2 + g); c.scale.setScalar(0.36 * rebote(t, t1 - 0.6 + i * 0.04, 0.35) + 1e-4); }); ui.contador(22, 'carros', { t, desde: t1, dur: 0.8, hasta: t2, y: 1440 }); ui.contador(30, 'km/h', { t, desde: t3, dur: 0.4, y: 1440 }); ui.etiqueta('Japón', { t, desde: e.cuando('Japón'), hasta: t1 + 2, y: 1580, icono: null, color: P.rojo }); e.tomas(t, [[0, ...e.vista({ centro: [0, 0, 0], ancho: 21, alza: 60, giro: -25 })], [e.dur, ...e.vista({ centro: [0, 0, 0.4], ancho: 18.5, alza: 44, giro: 20 })]]); };
  },
  facil(e) {
    e.cielo('dia'); const A = anillo(e), T = ['semáforos', 'cruces', 'nada'].map((w) => e.cuando(w));
    return (t, ui) => { A.cs.forEach((c, i) => A.pon(i, (i / 22) * Math.PI * 2 + t * 0.42)); ['semáforos', 'cruces', 'nada de nada'].forEach((w, i) => ui.etiqueta(w, { t, desde: T[i], y: 1360 + i * 108, icono: 'x', color: [P.rojo, P.naranja, P.amarillo][i] })); e.tomas(t, [[0, ...e.vista({ centro: [0, 0.4, 6.4], ancho: 9, alza: 22, giro: -15 })], [e.dur, ...e.vista({ centro: [0, 0.4, 6.4], ancho: 7.6, alza: 17, giro: 12 })]]); };
  },
  frena(e) {
    e.cielo('atardecer'); e.piso('#4b2f63'); e.pon(M.horizonte({ z: -22, colores: ['#4a2b6b', '#5a3278', '#3f2660'] })); const cl = e.pon(M.calle({ ancho: 5, largo: 160 })), T = [e.cuando('bajó'), e.cuando('frenó'), e.cuando('otro')], cs = [0, 1, 2].map((i) => e.pon(carro([0, 3, 2][i])));
    return (t, ui) => { cl.avanza(t * 7); cs.forEach((c, i) => { const f = suave(t, T[i], T[i] + 0.7), g = [0, 0.7, 1.7][i]; c.position.set(5.2 - i * 5.2 - (i ? 0 : f * 0.6) + (i === 1 ? suave(t, T[0], T[1]) * 0.45 - f * 0.9 : 0) + (i === 2 ? suave(t, T[1], T[2]) * 0.5 - f * 1.3 : 0), 0, 0); c.rodar(t * 7 - f * g * t); c.cuerpo.rotation.z = -golpe(t, T[i] + 0.1, 0.8) * (0.03 + i * 0.025); frenaA(c, t > T[i]); });
      ['un chin', 'más', '¡MÁS!'].forEach((w, i) => ui.titular(w, { t, desde: T[i], hasta: T[i + 1] ?? 99, y: 1430, tam: 90 + i * 28, color: [P.amarillo, P.naranja, P.rojo][i] })); const v = (x, a, g) => e.vista({ centro: [x, 1.0, 0], ancho: a, giro: g, alza: 8 }); e.tomas(t, [[0, ...v(4.6, 7, -14)], [T[1] - 0.5, ...v(4.2, 6.6, -10)], [T[1] + 0.1, ...v(-0.3, 6.4, -6)], [T[2] - 0.3, ...v(-0.6, 6.4, -4)], [T[2] + 0.3, ...v(-4.8, 6.2, 4)], [e.dur, ...v(-4.8, 5.6, 6)]]); };
  },
  ola(e) {
    e.cielo('atardecer'); const A = anillo(e), tv = e.cuando('viajó'), tp = e.cuando('parados'), N = 22, onA = e.pon(halo('#ff3b4e', 5, 0)); let sim;
    // simulación sencilla: los carros avanzan salvo dentro de la ola, que se mueve en sentido contrario
    const calcula = () => { const dt = 1 / 60, n = Math.ceil((e.dur + 2) / dt), pos = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2), h = []; for (let k = 0; k < n; k++) { const T = k * dt - 0.5, F = suave(T, tv - 0.8, tp), L = pos.map((p, i) => { const s = (pos[(i + 1) % N] - p + Math.PI * 4) % (Math.PI * 2), seg = 0.165; let v = 0.55 * Math.min(1, Math.max(0, (s - seg) / 0.1)); if (i === 4 && T > tv - 0.7 && T < tv + 0.7) v *= 0.05; return v; }); h.push(pos.map((p, i) => [p, L[i]])); L.forEach((v, i) => (pos[i] += v * dt)); } return h; };
    return (t, ui) => { sim ??= calcula(); const f = sim[Math.max(0, Math.min(sim.length - 1, Math.round((t + 0.5) * 60)))]; let sx = 0, sz = 0, n = 0; f.forEach(([a, v], i) => { A.pon(i, a); const q = v < 0.2; frenaA(A.cs[i], q); if (q) { sx += A.cs[i].position.x; sz += A.cs[i].position.z; n++; } }); onA.fuerza(n ? 0.5 : 0); if (n) onA.position.set(sx / n, 1, sz / n);
      ui.titular('LA OLA VA HACIA ATRÁS', { t, desde: tv, hasta: tp, y: 1450, tam: 70 }); ui.sello('PARADOS', { t, desde: tp, y: 1440 }); e.tomas(t, [[0, ...e.vista({ centro: [0, 0, 0.3], ancho: 18.5, alza: 52, giro: 10 })], [e.dur, ...e.vista({ centro: [0, 0, 0.3], ancho: 17, alza: 46, giro: -14 })]]); };
  },
  nombre(e) {
    ciudad(e); e.pon(M.calle({ ancho: 7 })); const g = M.carro({ color: '#eef0ff' }), f = e.pon(grupo(g, halo('#a9b4ff', 7, 0.35))), cs = [-9.2, -4.6, 4.6, 9.2].map((x, i) => e.pon(carro(i + 1, { pos: [x, 0, 2.2] }))), tf = e.cuando('fantasma'), tp = e.cuando('pegados');
    return (t, ui) => { f.position.set(0, 1.9 + onda(t, 0.4) * 0.2, -0.6); f.rotation.y = -0.35 + onda(t, 0.2) * 0.2; f.scale.setScalar(rebote(t, tf - 0.5, 0.6) + 1e-4); g.luces(true); const k = suave(t, e.cuando('muchos'), tp + 0.2); [-9.2, -4.6, 4.6, 9.2].forEach((x, i) => { cs[i].position.x = mezcla(x * 1.5, [-6.6, -2.2, 2.2, 6.6][i], k); cs[i].rodar(cs[i].position.x); frenaA(cs[i], t > tp); }); ui.titular('TAPÓN FANTASMA', { t, desde: tf - 0.2, y: 1470, tam: 98, color: P.turquesa }); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.9, 0], ancho: 7.6, giro: 10 })], [e.dur, ...e.vista({ centro: [0, 1.7, 0], ancho: 8.8, giro: -8 })]]); };
  },
  culpa(e) {
    ciudad(e, 'rojo'); e.pon(M.calle({ ancho: 7 })); const ps = Array.from({ length: 5 }, (_, i) => e.pon(M.persona({ camisa: COL[i], peinado: ['corto', 'largo', 'afro', 'corto', 'largo'][i], piel: ['#a8693f', '#d59a6a', '#6b412a', '#c58453', '#8a5434'][i], gorra: i === 3 ? P.amarillo : null, pos: [(i - 2) * 0.8, 0, i % 2 ? 0 : 0.5], giro: -90 }))), ta = e.cuando('accidente'), tt = e.cuando('todos');
    return (t, ui) => { ps.forEach((p, i) => { p.quieto(t + i * 0.3, t > tt ? { brazoD: 88, codoD: 5, abreD: -18 + i * 9 } : {}).cara(t > tt ? 'preocupada' : 'normal'); p.position.y = golpe(t, tt + i * 0.05, 0.5) * 0.14; }); ui.papel('"Fue un accidente"', { t, desde: 0.35, hasta: tt - 0.1, y: 700, tam: 58 }); if (t > ta && t < tt) ui.etiqueta('no', { t, desde: ta, hasta: tt - 0.1, y: 850, icono: 'x', color: P.rojo, tam: 54 }); ui.titular('FUIMOS TODOS', { t, desde: tt, y: 1460 }); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.05, 0], ancho: 4.5 })], [tt, ...e.vista({ centro: [0, 1.0, 0], ancho: 4.4 })], [e.dur, ...e.vista({ centro: [0, 1.0, 0], ancho: 3.9 })]]); };
  },
  ayuda(e) {
    e.cielo('dia'); const A = anillo(e), N = 22, tu = e.cuando('uno'), tc = e.cuando('calmar'), ar = e.pon(M.flecha3d({ color: P.amarillo, esc: 1.5 })); let sim;
    const calcula = () => { const dt = 1 / 60, n = Math.ceil((e.dur + 2) / dt), pos = Array.from({ length: N }, (_, i) => i * 0.18 + (i > 13 ? (i - 13) * 0.14 : 0)), h = []; for (let k = 0; k < n; k++) { const T = k * dt - 0.5, c = suave(T, tu - 0.4, tc + 0.4), L = pos.map((p, i) => { const s = (pos[(i + 1) % N] - p + Math.PI * 4) % (Math.PI * 2), libre = 0.55 * Math.min(1, Math.max(0, (s - 0.165) / 0.1)); return mezcla(libre, 0.42 * Math.min(1.6, s / (Math.PI * 2 / N)), c); }); h.push(pos.map((p, i) => [p, L[i]])); L.forEach((v, i) => (pos[i] += v * dt)); } return h; };
    return (t, ui) => { sim ??= calcula(); const f = sim[Math.max(0, Math.min(sim.length - 1, Math.round((t + 0.5) * 60)))]; f.forEach(([a, v], i) => { A.pon(i, a); frenaA(A.cs[i], v < 0.2); }); const p = A.cs[13].position; ar.position.set(p.x, 2.3 + onda(t, 1.2) * 0.2, p.z); ar.rotation.z = -Math.PI / 2; ar.scale.setScalar(1.5 * rebote(t, tu - 0.1) + 1e-4); e.tomas(t, [[0, ...e.vista({ centro: [0, 0, 0.3], ancho: 19, alza: 50, giro: -12 })], [e.dur, ...e.vista({ centro: [0, 0, 0.3], ancho: 17.5, alza: 44, giro: 12 })]]); ui.etiqueta('un solo carro parejito', { t, desde: tu, y: 1430 }); ui.etiqueta('la ola se calma', { t, desde: tc, y: 1540, color: P.verde }); };
  },
  tu(e) {
    e.cielo('amanecer'); e.piso('#6b6f9c'); e.pon(M.horizonte({ z: -24, colores: ['#5d6ab0', '#6b76bd', '#525fa5'], prendidas: 0.15 })); const cl = e.pon(M.calle({ ancho: 5, largo: 160 })), a = e.pon(carro(0, { pos: [0, 0, 0] })), b = e.pon(carro(1)), pz = [-7, 1, 9].map((x) => e.pon(M.palma({ pos: [x, 0, -4] }))), ts = e.cuando('espacio'), tp = e.cuando('parejito');
    return (t, ui) => { cl.avanza(t * 6); pz.forEach((p, i) => { p.position.x = ((-7 + i * 8 - t * 6 + 12 + 240) % 24) - 12; }); a.rodar(t * 6); b.rodar(t * 6); a.position.x = -2.2; b.position.x = mezcla(2.5, 5.2, suave(t, ts - 0.3, ts + 0.6)); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.1, 0], ancho: 7, giro: -8, alza: 9 })], [e.dur, ...e.vista({ centro: [1.2, 1.1, 0], ancho: 9.6, giro: 4, alza: 9 })]]); if (t > ts) { const p = e.aPantalla([0.1, 0.8, 1]), q = e.aPantalla([b.position.x - 2.4, 0.8, 1]); ui.flecha(p, q, { t, desde: ts + 0.1, color: P.amarillo, curva: 0 }); } ui.etiqueta('deja espacio', { t, desde: ts, y: 1430 }); ui.etiqueta('parejito', { t, desde: tp, y: 1540, color: P.verde }); };
  },
  final(e) {
    ciudad(e); e.pon(M.calle({ ancho: 6 })); const a = e.pon(carro(0, { pos: [2.1, 0, 0] })), b = e.pon(carro(1, { pos: [-3, 0, 0] })), tp = e.cuando('pega'), ta = e.cuando('autopista');
    return (t, ui) => { b.position.x = mezcla(-5, -2.35, suave(t, tp - 0.6, tp)); b.rodar(b.position.x); b.luces(onda(t, 3) > 0 && t > tp); b.cuerpo.rotation.z = -golpe(t, tp, 0.6) * 0.06; frenaA(a, t > tp); ui.globo('¡PIIII!', { t, desde: tp, x: 300, y: 700, px: 350, py: 870 }); ui.etiqueta('Mándaselo', { t, desde: 0.3, y: 1500, icono: 'flecha' }); e.tiembla(t, tp, 0.05); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.3, 0], ancho: 9, giro: 12, alza: 9 })], [e.dur, ...e.vista({ centro: [-0.2, 1.2, 0], ancho: 7.6, giro: -6, alza: 8 })]]); };
  },
};
