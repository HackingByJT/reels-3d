import * as M from 'motor/modelos.js';
import { PALETA as P, suave, lineal, rebote, golpe, entre, onda, mezcla, grupo, sombra } from 'motor/nucleo.js';

// Calle de barrio reutilizable: el fondo corre hacia atrás y los personajes se quedan en cuadro.
const calleDeBarrio = (e, vel = 7) => {
  e.cielo('noche'); e.piso('#241d40');
  const fondo = e.pon(grupo(M.barrio({ n: 16, z: -4.6 }), ...[-14, -5, 4, 13].map((x) => M.poste({ pos: [x, 0, -2.8] })), M.cable([-30, 5.2, -2.8], [30, 5.2, -2.8], 0.3)));
  const calle = e.pon(M.calle({ largo: 120 })); e.pon(M.luna({ pos: [2.6, 8.4, -14], esc: 1 }));
  return (t) => { fondo.position.x = 9 - t * vel; calle.avanza(t * vel); };
};
const motorista = (op = {}) => { const m = M.moto({ color: P.rojo, ...op }).luces(); const p = M.persona({ gorra: P.amarillo, camisa: P.turquesa }); m.monta(p); m.piloto = p; return m; };

export default {
  gancho(e) {
    const corre = calleDeBarrio(e, 9), m = e.pon(motorista({ pos: [0.75, 0, 0] })), d = e.pon(M.perro({ pos: [-1.5, 0, 0.35] })), h = e.pon(M.humo({ pos: [-0.35, 0.35, 0.1] })), r = e.pon(M.rayas({ pos: [0, 0.4, 0.8] }));
    const tp = e.cuando('persiguen'), td = e.cuando('dinero');
    return (t, ui) => {
      corre(t); m.rodar(t * 9); m.cuerpo.position.y = Math.abs(onda(t, 7)) * 0.02; m.piloto.cara(t > tp ? 'sorpresa' : 'normal').mirarA(t > tp ? mezcla(0, -65, suave(t, tp, tp + 0.3)) : 0);
      d.correr(t).ladrar(Math.max(0, onda(t, 2.6))); d.position.x = mezcla(-2.6, -1.25, suave(t, 0, 0.7)) + onda(t, 0.7) * 0.12;
      h.sopla(t); r.pasa(t, 0.8);
      ui.titular('¡PÁGAME LO MÍO!', { t, desde: td, y: 1420, tam: 104 });
      e.tomas(t, [[0, ...e.vista({ centro: [0, 1.0, 0], ancho: 4.1, giro: 12, alza: 5 })], [e.dur, ...e.vista({ centro: [0, 0.95, 0], ancho: 3.9, giro: -8, alza: 4 })]]);
    };
  },
  calle(e) {
    const corre = calleDeBarrio(e, 5), m = e.pon(motorista({ pos: [0.3, 0, 0] })), d = e.pon(M.perro({ pos: [-3, 0, 0.9] })), h = e.pon(M.humo({ pos: [-0.8, 0.35, 0.1] }));
    const ts = e.cuando('sale'), tn = e.cuando('nada');
    return (t, ui) => {
      corre(t); m.rodar(t * 5); h.sopla(t, 0.6); m.piloto.cara(t > ts ? 'sorpresa' : 'feliz').mirarA(-70 * suave(t, ts + 0.15, ts + 0.4));
      m.piloto.cabeza.rotation.z = t < tn ? onda(t, 1.1) * 0.12 : 0;
      d.position.x = mezcla(-4.5, -1.15, rebote(t, ts - 0.1, 0.8)); d.correr(t, 2.7).ladrar(t > ts + 0.4 ? Math.max(0, onda(t, 2.6)) : 0); e.tiembla(t, ts, 0.06);
      ui.etiqueta('tú, tranquilo', { t, desde: 0.35, hasta: tn, color: P.turquesa }); ui.globo('¡JAU!', { t, desde: ts + 0.45, x: 300, y: 800, px: 330, py: 985 });
      e.tomas(t, [[0, ...e.vista({ centro: [0.3, 1.05, 0], ancho: 2.9, giro: 14 })], [tn, ...e.vista({ centro: [0.3, 1.05, 0], ancho: 2.7, giro: 8 })], [ts + 0.3, ...e.vista({ centro: [-0.3, 0.95, 0], ancho: 3.8, giro: -6 })]]);
    };
  },
  odio(e) {
    e.cielo('escenario'); e.piso('#1c1438'); const d = e.pon(M.perro({ giro: -42 })), c = e.pon(M.corazon({ pos: [0.05, 1.25, -0.4], esc: 0.38 })), t1 = e.cuando('odia');
    return (t, ui) => {
      d.sentado(t); d.cabeza.rotation.x = suave(t, 0.4, 0.8) * 0.35; c.scale.setScalar(0.38 * rebote(t, 0.1) * (1 + Math.max(0, onda(t, 1.4)) * 0.08)); c.rotation.y = onda(t, 0.4) * 0.4;
      ui.sello('NO TE ODIA', { t, desde: t1, y: 1420 }); e.tiembla(t, t1 + 0.15, 0.03);
      e.tomas(t, [[0, ...e.vista({ centro: [0.05, 0.75, 0], ancho: 1.9 })], [e.dur, ...e.vista({ centro: [0.05, 0.75, 0], ancho: 1.6 })]]);
    };
  },
  instinto(e) {
    e.cielo('noche'); e.piso(); e.pon(M.calle()); const d = e.pon(M.perro({ pos: [-0.5, 0, 1.2], giro: -20 })), m = e.pon(motorista({ pos: [-9, 0, -0.6] })), ce = e.pon(M.cerebro({ pos: [0.1, 1.62, 0.6], giro: -20, esc: 0.8 }));
    const tp = e.cuando('pasa'), tk = e.cuando('prende'), ti = e.cuando('instinto');
    return (t, ui) => {
      const x = mezcla(-7, 8, lineal(t, tp - 0.35, tp + 1.0)); m.position.x = x; m.rodar(x); d.sentado(t); d.cabeza.rotation.y = mezcla(0.9, -0.8, suave(t, tp - 0.1, tp + 0.7)); d.ladrar(t > tk ? Math.max(0, onda(t, 2)) * 0.6 : 0);
      ce.scale.setScalar(0.8 * rebote(t, tk - 0.35, 0.5) + 1e-4); const k = t > tk && (t - tk > 0.5 || Math.floor((t - tk) * 12) % 2 === 0); ce.zona(0, k ? P.amarillo : null).zona(1, k ? P.naranja : null).late(t, 1.6); ce.rotation.y = -0.35 + onda(t, 0.25) * 0.25;
      ui.etiqueta('instinto de presa', { t, desde: ti, icono: 'alerta', y: 1570 });
      e.tomas(t, [[0, ...e.vista({ centro: [-0.1, 0.9, 0.8], ancho: 3 })], [tk - 0.3, ...e.vista({ centro: [-0.1, 0.9, 0.8], ancho: 2.8 })], [tk + 0.4, ...e.vista({ centro: [-0.05, 1.18, 0.8], ancho: 2.7 })]]);
    };
  },
  cadena(e) {
    e.cielo('azulnoche'); e.piso('#141f44'); const T = ['ver', 'acechar', 'perseguir', 'agarrar'].map((w) => e.cuando(w)), nom = ['1. VER', '2. ACECHAR', '3. PERSEGUIR', '4. AGARRAR'], col = [P.turquesa, P.amarillo, P.naranja, P.rojo];
    const ds = [0, 1, 2, 3].map((i) => e.pon(M.perro({ pos: [i * 3, 0, 0], color: '#c98542' }))), pel = e.pon(M.tenis({ pos: [9.62, 0.1, 0.05], esc: 0.5 }));
    return (t, ui) => {
      ds[0].sentado(t); ds[0].cabeza.rotation.x = onda(t, 0.8) * 0.15; ds[1].caminar(t * 0.4); ds[1].cuerpo.scale.y = 0.78; ds[1].cabeza.position.y = 0.6; ds[2].correr(t, 2.6); ds[3].caminar(0).ladrar(t < T[3] + 0.1 ? 1 : 0.25); ds[3].cabeza.rotation.z = -0.35; ds[3].cabeza.rotation.x = onda(t, 5) * 0.3; pel.position.y = 0.42 + onda(t, 5) * 0.05; pel.rotation.z = -0.5 + onda(t, 5) * 0.25;
      const i = T.findLastIndex((x) => t >= x - 0.12), j = Math.max(0, i); T.forEach((x, k) => { if (k === j && i >= 0) ui.titular(nom[k], { t, desde: x - 0.05, y: 1400, color: col[k], tam: 104, giro: -0.03 }); });
      const ks = [[0, ...e.vista({ centro: [0, 0.6, 0], ancho: 2.7, giro: -15 })]]; T.forEach((x, k) => { if (k) ks.push([x - 0.3, ...ks.at(-1).slice(1)]); ks.push([x + (k ? 0.02 : 0), ...e.vista({ centro: [k * 3 + 0.1, 0.6, 0], ancho: 2.1, giro: k % 2 ? 10 : -10 })]); }); e.tomas(t, ks);
    };
  },
  checklist(e) {
    const corre = calleDeBarrio(e, 8), m = e.pon(motorista({ pos: [0, 0, 0] })), h = e.pon(M.humo({ pos: [-1.1, 0.35, 0.1] })), o = e.pon(M.ondas({ pos: [-0.9, 0.4, 0.4], r: 1.0 })), a = e.cuando('mueve'), b = e.cuando('suena'), c = e.cuando('huyendo');
    return (t, ui) => {
      corre(t); m.rodar(t * 8); h.sopla(t); o.emite(t, entre(t, b - 0.1, c, 0.2)); m.position.x = mezcla(0, 5, suave(t, c + 0.1, c + 0.9) ** 2);  m.inclina(golpe(t, c, 0.8) * 0.18);
      ui.etiqueta('se mueve', { t, desde: a, y: 1320, color: P.turquesa }); ui.etiqueta('suena', { t, desde: b, y: 1425, color: P.amarillo }); ui.etiqueta('huye', { t, desde: c, y: 1530, color: P.rosa, icono: 'flecha' });
      e.tomas(t, [[0, ...e.vista({ centro: [0, 1.0, 0], ancho: 3.2, giro: 18 })], [e.dur, ...e.vista({ centro: [0, 0.95, 0], ancho: 3.0, giro: -4 })]]);
    };
  },
  pastor(e) {
    e.cielo('dia'); e.piso('#58b06a'); const d = e.pon(M.perro({ color: '#3b3547', mancha: '#ffffff', collar: P.azul, pos: [-0.75, 0, 0.8], giro: -25 }));
    const os = [0, 1, 2].map((i) => e.pon(M.oveja({ pos: [0, 0, -0.9 - i * 0.35], esc: 1.1 }))); [[-3, 0, -4], [3.2, 0, -5]].forEach((p) => e.pon(M.arbol({ pos: p }))); const nub = [[-1.5, 4.6, -7], [1.9, 5.4, -8]].map((p) => e.pon(M.nube({ pos: p })));
    const tp = e.cuando('pendientes'), tm = e.cuando('mueve');
    return (t, ui) => {
      os.forEach((o, i) => { o.position.x = -1.2 + i * 1.05 + t * 0.32; o.caminar(t + i * 0.2); }); nub.forEach((n, i) => (n.position.x += 0.002 * (i ? 1 : -1)));
      d.sentado(t); d.cabeza.rotation.y = mezcla(0.95, -0.2, lineal(t, 0.4, e.dur)); d.cabeza.rotation.z = -0.35;
      e.tomas(t, [[0, ...e.vista({ centro: [0, 0.8, 0], ancho: 3.6, alza: 9 })], [e.dur, ...e.vista({ centro: [0.1, 0.8, 0], ancho: 3.1, alza: 7 })]]);
      if (t > tp) ui.circulo(e.aPantalla(os[1], 0.62), 150, { t, desde: tp, hasta: tm + 0.6, color: P.amarillo }); ui.etiqueta('ojo de pastor', { t, desde: tp + 0.1 });
    };
  },
  razas(e) {
    e.cielo('escenario'); e.piso('#1c1438'); const cs = [['#c98542', '#f3dfbd', 1], ['#4a4258', '#d8d2e6', 1.18], ['#f0e2c4', '#ffffff', 0.72], ['#8a4f2e', '#e7c79c', 0.92]], xs = [-1.15, -0.2, 0.62, 1.35], tc = e.cuando('cualquier'); const ds = cs.map(([color, mancha, esc], i) => e.pon(M.perro({ color, mancha, esc, pos: [xs[i], 0, i % 2 ? -0.5 : 0.3], giro: -55, collar: [P.rojo, P.azul, P.turquesa, P.amarillo][i] })));
    return (t, ui) => { ds.forEach((d, i) => { d.sentado(t + i * 0.2).ladrar(t > tc + i * 0.13 ? Math.max(0, onda(t, 2.2, i * 0.2)) : 0); d.position.y = golpe(t, tc + i * 0.13, 0.5) * 0.2; }); ui.titular('TODOS', { t, desde: tc, y: 1400 }); e.tomas(t, [[0, ...e.vista({ centro: [0.15, 0.65, 0], ancho: 3.9, giro: -10 })], [e.dur, ...e.vista({ centro: [0.15, 0.65, 0], ancho: 3.7, giro: 8 })]]); };
  },
  peligro(e) {
    const corre = calleDeBarrio(e, 0); e.cielo('rojo', { estrellas: 0.4 }); const m = e.pon(motorista({ pos: [-0.2, 0, 0] })), d = e.pon(M.perro({ pos: [1.6, 0, 0.3], giro: 180 })), h = e.pon(M.humo({ pos: [-0.9, 0.15, 0.1], tam: 0.26 })), tm = e.cuando('matar'), tc = e.cuando('caer'); corre(0.7);
    return (t, ui) => {
      const f = suave(t, tm - 0.4, tm); m.position.x = mezcla(-5, -0.55, f); m.rodar(m.position.x); d.sentado(t).ladrar(0); d.position.x = 1.55 + golpe(t, tm, 0.6) * 0.35; h.sopla(t, entre(t, tm - 0.2, tm + 1.2, 0.3)); m.piloto.cara('sorpresa');
      m.rotation.z = golpe(t, tm, 0.7) * -0.12; m.rotation.x = -suave(t, tc, tc + 0.35) * 0.55; e.tiembla(t, tm, 0.08); e.tiembla(t, tc + 0.3, 0.1);
      ui.sello('PELIGRO', { t, desde: 0.35, hasta: tm - 0.45, y: 700, tam: 120 }); ui.etiqueta('él', { t, desde: tm, hasta: tc, y: 1430, color: P.rojo, icono: 'alerta' }); ui.etiqueta('y tú también', { t, desde: tc, y: 1430, color: P.rojo, icono: 'alerta' });
      e.tomas(t, [[0, ...e.vista({ centro: [0.6, 0.9, 0], ancho: 3.8, giro: -10 })], [tm, ...e.vista({ centro: [0.35, 0.9, 0], ancho: 3.6, giro: 6 })], [e.dur, ...e.vista({ centro: [0.2, 0.9, 0], ancho: 3.1, giro: 12 })]]);
    };
  },
  solucion(e) {
    e.cielo('amanecer'); e.piso('#6c6a86'); e.pon(M.calle({ ancho: 3.4 })).position.z = -2.6; e.pon(M.barrio({ n: 8, z: -7 })); const p = e.pon(M.persona({ pos: [-0.85, 0, 0.6], giro: -15, camisa: P.morado, peinado: 'afro' })), d = e.pon(M.perro({ pos: [0.65, 0, 0.6], giro: -18 })), m = e.pon(motorista({ pos: [-12, 0, -2.4] })), g = e.pon(M.corazon({ esc: 0.12, color: P.amarillo }));
    const tg = e.cuando('golpe'), tc = e.cuando('Correa'), tp = e.cuando('premio'), tm = e.cuando('pase'), tq = e.cuando('tranquilo'); const correa = e.pon(M.cable([-0.45, 0.95, 0.75], [0.62, 0.62, 0.75], 0.06, 0.022)); correa.material = correa.material.clone(); correa.material.color.set('#e5484d');
    return (t, ui) => {
      p.quieto(t, { brazoD: 35, codoD: 35 }).cara('feliz'); d.sentado(t); d.cabeza.rotation.y = 0.35 - 0.7 * entre(t, tm, tm + 1.1, 0.3); correa.visible = t > tc; if (t > tp && t < tm) p.pose({ brazoD: 62, codoD: 20, torso: 8 });
      g.visible = t > tp; const k = suave(t, tq, tq + 0.35); g.position.set(mezcla(-0.12, 0.98, k), mezcla(1.12, 0.78, k) + Math.sin(k * Math.PI) * 0.25, 0.95); g.scale.setScalar(0.17 * rebote(t, tp) * (1 - suave(t, tq + 0.35, tq + 0.5)) + 1e-4); g.rotation.y = t * 3;
      const x = mezcla(-8, 9, lineal(t, tm - 0.4, tm + 1.5)); m.position.x = x; m.rodar(x);
      ui.etiqueta('golpes', { t, desde: tg - 0.1, hasta: tc - 0.05, y: 1470, color: P.rojo, icono: 'x', tachar: tg + 0.15 }); ui.etiqueta('correa', { t, desde: tc, y: 1420, color: P.turquesa }); ui.etiqueta('premio por la calma', { t, desde: tp, y: 1525 });
      e.tomas(t, [[0, ...e.vista({ centro: [-0.1, 0.95, 0.4], ancho: 3.1, giro: 6 })], [tp, ...e.vista({ centro: [0, 0.95, 0.4], ancho: 2.8 })], [tm + 0.6, ...e.vista({ centro: [0, 1.0, 0], ancho: 3.6, giro: -5 })], [e.dur, ...e.vista({ centro: [0.35, 0.8, 0.4], ancho: 2.3, giro: -5 })]]);
    };
  },
  final(e) {
    e.cielo('escenario'); const f = e.pon(M.telefono({ pos: [0, 0, 0] })), d = e.pon(M.perro({ pos: [0.95, -0.02, 0.5], esc: 0.62, giro: 215 })); e.piso('#1c1438'); const tp = e.cuando('pana'), ts = e.cuando('sube');
    return (t, ui) => {
      const n = 1 + (t > tp) + (t > ts + 0.4); f.pantalla(M.PANTALLAS.chat('El pana', ['>Mira esto', 'JAJAJA', '¡Ese soy yo!'].slice(0, n))); f.vibrar(t, golpe(t, 0.15, 0.5)); f.rotation.y = onda(t, 0.18) * 0.18; d.sentado(t).ladrar(Math.max(0, onda(t, 1.4)) * 0.7);
      ui.etiqueta('Mándaselo', { t, desde: 0.2, y: 1530, icono: 'flecha' }); e.tomas(t, [[0, ...e.vista({ centro: [0.15, 1.1, 0], ancho: 2.5, giro: -6 })], [e.dur, ...e.vista({ centro: [0.15, 1.08, 0], ancho: 2.2, giro: 5 })]]);
    };
  },
};
