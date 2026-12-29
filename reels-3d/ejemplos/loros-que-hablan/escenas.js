import * as M from 'motor/modelos.js';
import { PALETA as P, G, THREE, pieza, halo, suave, lineal, rebote, golpe, entre, onda, mezcla, grupo } from 'motor/nucleo.js';

const habla = (t, a, b) => entre(t, a, b, 0.1) * (0.45 + 0.55 * Math.abs(onda(t, 3.3)));
const selva = (e) => { e.cielo(['#0b2a3a', '#14584f', '#3f9a62'], { estrellas: 0, luz: 'dia' }); e.piso('#1f6b46'); [[-3.4, 0, -4, 1.5], [3.3, 0, -5, 1.7], [-1.2, 0, -8, 2], [2, 0, -9, 2.1], [-5, 0, -9, 2]].forEach(([x, y, z, k]) => e.pon(M.arbol({ pos: [x, y, z], esc: k, color: k > 1.8 ? '#1d7a4c' : '#2f9e5e' }))); };
const COL = [{}, { cuerpo: '#e5484d', ala: '#2f6fd1', frente: '#ffc62e', pecho: '#ff8a4c' }, { cuerpo: '#4b7be5', ala: '#28408f', frente: '#ffd23f', pecho: '#ffd23f' }, { cuerpo: '#ffc62e', ala: '#f2872b', frente: '#e5484d', pecho: '#fff1c9' }, { cuerpo: '#9aa0b8', ala: '#6b7090', frente: '#c9ccd8', pecho: '#c9ccd8' }];

export default {
  gancho(e) {
    e.cielo('interior'); const h = e.pon(M.habitacion({ ventana: -1.2, pared: '#4a6fb5' })); e.pon(M.mesa({ pos: [0.62, 0, -0.1], ancho: 1.1 })); const l = e.pon(M.loro({ pos: [0.62, 0.76, -0.05], giro: 205, esc: 0.75 })), p = e.pon(M.persona({ pos: [-0.72, 0, 0.1], giro: -18, peinado: 'largo', camisa: P.rosa, piel: '#d59a6a' })), tn = e.cuando('hablando'), tf = e.cuando('familia');
    return (t, ui) => {
      p.quieto(t).cara(t > tn ? 'sorpresa' : 'feliz'); p.cabeza.rotation.z = -0.12; l.quieto(t).hablar(habla(t, 0, tn + 0.3) + habla(t, tf, e.dur));
      e.tomas(t, [[0, ...e.vista({ centro: [0.1, 1.2, 0], ancho: 2.5, giro: 6 })], [tn + 0.3, ...e.vista({ centro: [0.1, 1.2, 0], ancho: 2.3 })], [tf, ...e.vista({ centro: [0.45, 1.25, 0], ancho: 1.8, giro: -6 })]]);
      ui.globo('¡Hola!', { t, desde: 0.15, hasta: tn + 0.5, x: 760, y: 600, px: 790, py: 780 }); ui.etiqueta('quiere ser familia', { t, desde: tf, icono: 'corazon', color: P.rosa });
    };
  },
  selva(e) {
    selva(e); e.pon(M.rama({ pos: [0, 1.4, 0], largo: 7 })); const ls = [-1.15, 0, 1.15].map((x, i) => e.pon(M.loro({ ...COL[i], pos: [x, 1.36, 0], giro: [-20, -50, 200][i] }))), v = e.pon(M.loro({ ...COL[3], esc: 0.8 })), a = e.cuando('aprenden'), s = e.cuando('sonidos'), g = e.cuando('grupo');
    const on = ls.map((l, i) => e.pon(M.ondas({ pos: [[-1.15, 0, 1.15][i], 2.3, 0.4], color: [P.verde, P.rojo, P.azul][i], r: 0.8 })));
    return (t, ui) => {
      ls.forEach((l, i) => { l.quieto(t + i * 0.7).hablar(habla(t, a + i * 0.45, a + i * 0.45 + 0.9)); on[i].emite(t, entre(t, a + i * 0.45, a + i * 0.45 + 1)); }); v.position.set(mezcla(-4, 5, lineal(t, 0, e.dur)), 3.4 + onda(t, 0.5) * 0.15, -1); v.aletear(t, 3.4);
      ui.etiqueta('viven en grupo', { t, desde: g, hasta: s, color: P.turquesa }); ui.etiqueta('se copian entre ellos', { t, desde: s });
      e.tomas(t, [[0, ...e.vista({ centro: [0, 2.0, 0], ancho: 4.4, giro: -12 })], [e.dur, ...e.vista({ centro: [0, 1.95, 0], ancho: 3.7, giro: 8 })]]);
    };
  },
  casa(e) {
    e.cielo('interior'); e.pon(M.habitacion({ pared: '#4a6fb5', puerta: false, ventana: 1.4 })); const j = e.pon(M.jaula({ pos: [0.55, 0.76, 0], esc: 0.72 })); e.pon(M.mesa({ pos: [0.55, 0, 0] })); const l = e.pon(M.loro({ pos: [0.55, 0.84, 0], giro: 200, esc: 0.55 })), p = e.pon(M.persona({ pos: [-0.8, 0, 0.2], giro: -15, peinado: 'largo', camisa: P.rosa, piel: '#d59a6a' })), t1 = e.cuando('metes'), t2 = e.cuando('tú');
    return (t, ui) => {
      const k = rebote(t, t1, 0.5); j.scale.set(0.72, 0.72 * Math.max(0.01, k), 0.72); l.quieto(t).hablar(habla(t, t2, e.dur)); p.quieto(t, { brazoD: 70 * suave(t, t2 - 0.3, t2), codoD: 20 }).cara(t > t2 ? 'feliz' : 'normal');
      e.tomas(t, [[0, ...e.vista({ centro: [0.35, 1.25, 0], ancho: 2.3, giro: -8 })], [e.dur, ...e.vista({ centro: [-0.1, 1.2, 0], ancho: 2.7, giro: 6 })]]); if (t > t2) ui.circulo(e.aPantalla(p.cabeza, 0.2), 170, { t, desde: t2, color: P.amarillo, grosor: 10 }); ui.titular('SU GRUPO ERES TÚ', { t, desde: t2, y: 1450, tam: 92 });
    };
  },
  copia(e) {
    e.cielo('escenario'); e.piso('#1c1438'); e.pon(M.rama({ pos: [0, 0.96, 0], largo: 16 })); const a = e.pon(M.loro({ pos: [-0.8, 0.92, 0], giro: -35 })), b = e.pon(M.loro({ ...COL[1], pos: [0.8, 0.92, 0], giro: -35 })), tc = e.cuando('copiar');
    return (t, ui) => {
      const mv = (l, q) => { l.quieto(q); l.cabeza.rotation.x = onda(q, 0.9) * 0.4; l.cuerpo.position.y = Math.abs(onda(q, 0.9)) * 0.07; if (q > tc - 0.3 && q < tc + 1.4) l.aletear(q, 2.4); l.hablar(habla(q, tc - 0.3, tc + 1.5)); };
      mv(a, t); mv(b, t - 0.3); ui.etiqueta('original', { t, desde: 0.3, x: 285, y: 1290, color: P.verde, icono: null }); ui.etiqueta('copia', { t, desde: tc, x: 795, y: 1290, color: P.rojo, icono: null });
      e.tomas(t, [[0, ...e.vista({ centro: [0, 1.4, 0], ancho: 3.5, giro: -6 })], [e.dur, ...e.vista({ centro: [0, 1.4, 0], ancho: 3.1, giro: 6 })]]);
    };
  },
  estudio(e) {
    e.cielo('azulnoche'); e.piso('#141f44'); const t1 = e.cuando('comparó'), t2 = e.cuando('nueve'), t0 = e.cuando('2015'), hl = e.pon(M.loro({ pos: [0, 0.2, 0], giro: -40 })), hc = e.pon(M.cerebro({ pos: [0.1, 1.55, 0] })); const ls = Array.from({ length: 9 }, (_, i) => e.pon(M.loro({ ...COL[i % 5], esc: 0.62, pos: [((i % 3) - 1) * 0.95, 0.0 + (2 - Math.floor(i / 3)) * 0.8, 0], giro: -35 })));
    return (t, ui) => {
      hl.quieto(t).hablar(golpe(t, 0.1, 0.8)); hc.late(t, 1.2); hc.rotation.y = -0.4 + onda(t, 0.3) * 0.4; const fuera = 1 - suave(t, t1 - 0.3, t1); hl.scale.setScalar(1.15 * fuera + 1e-4); hc.scale.setScalar(0.62 * rebote(t, 0.25) * fuera + 1e-4);
      ls.forEach((l, i) => { l.scale.setScalar(0.62 * rebote(t, t1 + i * 0.09, 0.4) + 1e-4); l.quieto(t + i * 0.31).hablar(golpe(t, t2 + i * 0.05, 0.5)); });
      ui.letrero('9 CEREBROS', '2015', { t, desde: t1 - 0.1, y: 500, tam: 96 }); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.6, 0], ancho: 3.6, alza: 3 })], [e.dur, ...e.vista({ centro: [0, 1.6, 0], ancho: 3.2, alza: 3 })]]); ui.etiqueta('nueve tipos de loro', { t, desde: t2 });
    };
  },
  anillo(e) {
    e.cielo('escenario'); e.piso('#1c1438'); const a = e.pon(M.loro({ cuerpo: '#2ed3c0', ala: '#1c8f9d', frente: '#8a57d6', pecho: '#ffffff', pos: [-0.8, 0, 0], esc: 0.55, giro: -30 })), b = e.pon(M.loro({ pos: [0.8, 0, 0], esc: 1, giro: -30 }));
    const centro = (x) => e.pon(grupo(pieza(G.bola(0.24, 22), P.amarillo), halo('#ffd84d', 1.4, 0.4))), c1 = centro(), c2 = centro(), an = e.pon(pieza(G.dona(0.44, 0.085, 40), P.rosa)), t1 = e.cuando('centro'), t2 = e.cuando('centro', 2), t3 = e.cuando('anillo'), tl = e.cuando('loro');
    c1.position.set(-0.8, 1.75, 0); c2.position.set(0.8, 1.75, 0); an.position.copy(c2.position);
    return (t, ui) => {
      a.quieto(t).aletear(t, 9); a.cuerpo.position.y += 0.35; b.quieto(t).hablar(habla(t, t3, e.dur)); b.position.x = mezcla(3, 0.8, suave(t, tl - 0.4, tl)); c1.scale.setScalar(rebote(t, t1) * (1 + onda(t, 1) * 0.04) + 1e-4); c2.scale.setScalar(rebote(t, t2) * (1 + onda(t, 1) * 0.04) + 1e-4);
      const k = rebote(t, t3 - 0.05, 0.6) + 1e-4; an.scale.setScalar(k); an.rotation.set(1.05 + onda(t, 0.35) * 0.18, 0, onda(t, 0.25) * 0.25);
      ui.etiqueta('otras aves', { t, desde: 0.3, x: 285, y: 1330, color: P.turquesa, icono: null, tam: 38 }); ui.etiqueta('loro', { t, desde: tl, x: 795, y: 1330, color: P.verde, icono: null, tam: 38 }); ui.titular('ANILLO EXTRA', { t, desde: t3, y: 1480, tam: 100, color: P.rosa });
      e.tomas(t, [[0, ...e.vista({ centro: [-0.6, 1.1, 0], ancho: 2.7 })], [tl - 0.4, ...e.vista({ centro: [-0.4, 1.1, 0], ancho: 2.7 })], [tl + 0.5, ...e.vista({ centro: [0, 1.15, 0], ancho: 3.6 })], [t3, ...e.vista({ centro: [0, 1.15, 0], ancho: 3.5 })], [e.dur, ...e.vista({ centro: [0.15, 1.25, 0], ancho: 3.0 })]]);
    };
  },
  edad(e) {
    selva(e); e.cielo('atardecer', { luz: 'calida' }); [[-1.9, 0, -2], [1.9, 0, -2.4]].forEach((p, i) => e.pon(M.palma({ pos: p, giro: i * 160 }))); const r = e.pon(M.reloj({ pos: [0, 0.5, 0], esc: 0.78 })), l = e.pon(M.loro({ ...COL[1], pos: [0, 2.05, 0], giro: -40, esc: 0.7 })), t1 = e.cuando('menos'), t2 = e.cuando('años');
    return (t, ui) => { r.hora(10 - 40 * suave(t, t1 - 0.4, t2 + 0.3)); r.rotation.y = onda(t, 0.3) * 0.25; l.quieto(t); ui.contador(29, 'millones de años', { t, desde: t1, dur: 1.1, y: 1450, tam: 190 }); e.tiembla(t, t2, 0.05); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.4, 0], ancho: 3.4 })], [e.dur, ...e.vista({ centro: [0, 1.35, 0], ancho: 2.8 })]]); };
  },
  ojo(e) {
    e.cielo('azulnoche'); e.piso('#141f44'); const ls = [0.6, 0.85, 1.2].map((k, i) => e.pon(M.loro({ ...COL[[2, 3, 4][i]], pos: [[-1.15, -0.25, 0.95][i], 0, 0], esc: k, giro: -40 }))), as = ls.map((_, i) => e.pon(pieza(G.dona(0.3, 0.06, 36), P.rosa))), tg = e.cuando('grande'), to = e.cuando('Ojo'), s = e.pon(M.signo({ pos: [0, 0.35, 1.2], esc: 0.9 }));
    return (t, ui) => {
      ls.forEach((l, i) => { l.quieto(t + i).hablar(habla(t, tg + 0.6 + i * 0.15, to)); as[i].position.set(l.position.x + 0.03, [0.98, 1.3, 1.85][i], 0); as[i].scale.setScalar(rebote(t, tg + i * 0.16) * [0.5, 0.75, 1.25][i] * (1 - suave(t, to, to + 0.2)) + 1e-4); as[i].rotation.set(1.05 + onda(t, 0.4, i * 0.2) * 0.2, 0, 0.1); }); s.scale.setScalar(0.9 * rebote(t, to, 0.5) + 1e-4); s.rotation.y = onda(t, 0.35) * 0.5;
      ui.sello('SIN PROBAR', { t, desde: e.cuando('probado'), y: 1440 }); e.tomas(t, [[0, ...e.vista({ centro: [0, 1.0, 0], ancho: 3.8, giro: -8 })], [to, ...e.vista({ centro: [0, 1.0, 0], ancho: 3.5 })], [e.dur, ...e.vista({ centro: [0, 1.05, 0.5], ancho: 3.0, giro: 8 })]]);
    };
  },
  significa(e) {
    e.cielo('interior'); const h = e.pon(M.habitacion({ pared: '#7a4f9e', puerta: -1.0, ventana: false })), p = e.pon(M.persona({ pos: [-1.0, 0, -2.2], giro: -60, gorra: P.rojo, camisa: P.verde })); e.pon(M.mesa({ pos: [0.7, 0, 0.3] })); const l = e.pon(M.loro({ pos: [0.7, 0.76, 0.3], giro: 215, esc: 0.8 })), tc = e.cuando('cómo'), ts = e.cuando('significa'), ta = e.cuando('alguien'), td = e.cuando('dice');
    return (t, ui) => {
      h.puerta.abre(suave(t, tc - 0.8, tc - 0.1)); p.visible = t > tc - 0.7; const k = suave(t, tc - 0.5, ta + 0.3); p.position.z = mezcla(-2.4, -0.7, k); k > 0.02 && k < 0.98 ? p.caminar(t, 1.1) : p.quieto(t); p.cara('feliz'); l.quieto(t).hablar(habla(t, tc, tc + 0.9) + habla(t, ta, e.dur)); l.cabeza.rotation.y = -0.5 * k;
      e.tomas(t, [[0, ...e.vista({ centro: [0.45, 1.25, 0], ancho: 2.2, giro: 8 })], [tc - 0.4, ...e.vista({ centro: [0, 1.25, 0], ancho: 3.0, giro: 4 })], [e.dur, ...e.vista({ centro: [0, 1.25, 0], ancho: 2.8, giro: -4 })]]);
      ui.globo('¿Cómo estás?', { t, desde: tc, hasta: ts + 0.2, x: 680, y: 640, px: 760, py: 850 }); ui.globo('¡Alguien entró!', { t, desde: ta - 0.05, x: 680, y: 640, px: 760, py: 850 }); ui.etiqueta('traducción', { t, desde: ts, y: 1500, icono: 'flecha' });
    };
  },
  final(e) {
    e.cielo('rosa'); e.piso('#4a1450'); const p = e.pon(M.persona({ pos: [0, 0, 0], giro: -90, peinado: 'largo', camisa: P.turquesa, piel: '#d59a6a' })), ls = [0, 1, 2].map((i) => M.loro({ ...COL[i], esc: 0.5 })); ls.forEach((l) => e.pon(l)); const c = e.pon(M.particulas('confeti', { n: 70, area: [5, 6, 3], centro: [0, 2.5, -0.5] })), tb = e.cuando('bandada'), tm = e.cuando('Mándaselo'), tg = e.cuando('grosero');
    return (t, ui) => {
      p.quieto(t, { abreD: 78, abreI: 78, brazoD: 0, brazoI: 0, codoD: 0, codoI: 0 }).cara('feliz'); [[-0.72, 1.5], [0.72, 1.5], [0, 1.98]].forEach(([x, y], i) => { const k = suave(t, 0.2 + i * 0.25, 1.1 + i * 0.25); ls[i].position.set(mezcla(x * 5 + (i === 2 ? 3 : 0), x, k), mezcla(y + 1.4, y, k), 0.1); ls[i].rotation.y = (i === 1 ? 215 : -40) * Math.PI / 180; k < 1 ? ls[i].aletear(t, 4) : ls[i].quieto(t + i); ls[i].hablar(habla(t, tb, tb + 0.8) + habla(t, tg, e.dur)); }); c.cae(t);
      ui.titular('ERES DE LA BANDADA', { t, desde: tb - 0.2, hasta: tm, y: 1450, tam: 88 }); ui.etiqueta('Mándaselo', { t, desde: tm, y: 1500, icono: 'flecha' }); ui.globo('¡#@%&!', { t, desde: tg, x: 780, y: 600, px: 660, py: 690 });
      e.tomas(t, [[0, ...e.vista({ centro: [0, 1.3, 0], ancho: 3.2 })], [e.dur, ...e.vista({ centro: [0, 1.4, 0], ancho: 2.4 })]]);
    };
  },
};
