import * as D from 'motor/dos.js';
import { suave, lineal, rebote, golpe, entre, onda, mezcla, limita } from 'motor/nucleo.js';

// Los dos equipos son inventados. Un personaje se define una vez y se repite en las escenas donde sale.
const bateador = (op = {}) => D.persona({ camisa: { tipo: 'jersey', color: '#cfd3e2', texto: 'NORTE', numero: 23, tinta: '#1f4fc4' }, pantalon: '#cfd3e2', gorra: { tipo: 'casco', color: '#2456d6', letra: 'N' }, ...op });
const pitcher = (op = {}) => D.persona({ camisa: { tipo: 'jersey', color: '#f6f1e4', texto: 'TIGRES', nombre: 'ROJAS', numero: 51 }, pantalon: '#ece7da', gorra: '#a5182d', pelo: 'corto', ...op });
const conBate = (p, op = {}) => { p.enMano('I', D.bate({ alto: 420 }), { rot: -24, ...op }); return p; };
// recorrido de la bola hacia la cámara: se agranda al acercarse
const viaje = (b, k, [x0, y0, a0], [x1, y1, a1]) => { const q = k * k; b.x = mezcla(x0, x1, q); b.y = mezcla(y0, y1, q); b.esc = mezcla(a0, a1, q) / 200; };

export default {
  gancho(e) {
    e.fondo('estadio');
    const b = conBate(e.pon(bateador({ x: 745, y: 1540, alto: 700 }))).pose('batear').cara('serio');
    const p = e.pon(pitcher({ x: 300, y: 1900, alto: 1250, vista: 'espalda' }));
    const f = e.pon(D.pelota({ x: 0, y: 0, z: 3, fuego: 160 }));
    const tl = e.cuando('Ni'), tg = e.cuando('llegar');
    return (t, ui) => {
      p.poses(t, [[0, 'normal'], [0.3, 'brazosarriba'], [tl - 0.4, 'lanzar'], [tl - 0.12, 'soltar']], 0.22);
      const k = lineal(t, tl - 0.05, tl + 0.4); f.visible = k > 0 && k < 1; f.gira = t * 900; viaje(f, k, [470, 1010, 60], [900, 1330, 330]);
      b.poses(t, [[0, 'batear'], [tl + 0.35, 'normal'], [tg, 'encoge']]).caras(t, [[0, 'serio'], [tl + 0.3, 'susto']]);
      b.rot = golpe(t, tl + 0.35, 0.5) * 7; e.tiembla(t, tl + 0.38, 22);
      ui.cifra('100', { t, desde: e.cuando('100'), hasta: tl - 0.1, x: 700, y: 660, tam: 250 });
      ui.placa('MILLAS', { t, desde: e.cuando('millas'), hasta: tl - 0.1, x: 700, y: 830 });
      e.camara(t, [[0, { zoom: 1.02 }], [tl, { zoom: 1.12, x: 570, y: 1010 }], [tl + 0.45, { zoom: 1.45, x: 690, y: 1130 }], [e.dur, { zoom: 1.52, x: 710, y: 1130 }]]);
    };
  },
  tiempo(e) {
    e.fondo('estadio').atenua(0.18);
    const p = e.pon(pitcher({ x: 200, y: 1560, alto: 620, mira: 1 })).cara('gana');
    const b = conBate(e.pon(bateador({ x: 890, y: 1560, alto: 600, mira: -1 }))).pose('batear').cara('serio');
    const linea = e.pon(D.ruta([330, 1230], [800, 1290], { curva: 0.06 })); const f = e.pon(D.pelota({ alto: 92, z: 2, fuego: 180 }));
    const t0 = e.cuando('sale'), t1 = e.cuando('décimas');
    return (t, ui) => {
      const k = lineal(t, t0, t1 + 0.1); linea.avance = k; [f.x, f.y] = linea.punto(k); f.gira = t * 700; f.visible = t > t0 - 0.02;
      p.poses(t, [[0, 'lanzar'], [t0 - 0.12, 'soltar']], 0.2);
      b.rot = onda(t, 1.4) * 1.5; b.caras(t, [[0, 'serio'], [t1, 'susto']]);
      ui.cifra('0.' + String(Math.round(k * 39)).padStart(2, '0'), { t, desde: 0, y: 760, tam: 300 });
      ui.placa('SEGUNDOS', { t, desde: 0.1, y: 960 });
      e.tiembla(t, t1 + 0.1);
      e.camara(t, [[0, { zoom: 1.05, y: 1000 }], [t0, { zoom: 1.05, y: 1000 }], [e.dur, { zoom: 1.14, x: 580, y: 1040 }]]);
    };
  },
  pestaneo(e) {
    e.fondo('estadio').atenua(0.35);
    const b = e.pon(bateador({ x: 540, y: 3060, alto: 2350 })).cara('serio');
    const p1 = e.cuando('2') + 0.05, p2 = e.cuando('pestañeos') + 0.3;
    const cuenta = [D.marca2d(true, { x: 340, y: 1690, alto: 170, z: 4 }), D.marca2d(true, { x: 740, y: 1690, alto: 170, z: 4 })]; e.pon(...cuenta);
    return (t, ui) => {
      const cierra = [p1, p2].some((q) => t > q && t < q + 0.17); b.cara(cierra ? 'dormido' : t > p2 + 0.17 ? 'sorpresa' : 'serio'); b.mirar(onda(t, 0.5) * 0.5, 0.1);
      cuenta.forEach((c, i) => (c.esc = 0.85 * rebote(t, [p1, p2][i])));
      ui.placa('DECIDE YA', { t, desde: e.cuando('decidir'), y: 1510 });
      e.camara(t, [[0, { zoom: 1 }], [e.dur, { zoom: 1.13, y: 1040 }]]);
    };
  },
  swing(e) {
    e.fondo('calle', { hora: 'tarde' });
    const p = e.pon(D.persona({ x: 440, y: 1760, alto: 800, camisa: { tipo: 'franela', color: '#f0a02b' }, gorra: '#1f4fc4' })); const bate = D.bate({ alto: 460 }); p.enMano('I', bate);
    const r = e.pon(D.reloj({ x: 860, y: 1050, alto: 270, color: '#2456d6' })); const v = e.pon(D.velocidad({ alto: 520, y: 1020, z: -1 }));
    const t0 = e.cuando('mover'), t1 = e.cuando('16');
    return (t, ui) => {
      const giro = (a) => suave(t, a, a + 0.24), k = giro(t0) * (1 - suave(t, t0 + 0.7, t0 + 1)) + giro(t1);
      p.poses(t, [[0, 'batear'], [t0, 'swing'], [t0 + 0.7, 'batear'], [t1, 'swing']], 0.16).caras(t, [[0, 'serio'], [t0, 'bravo'], [t1 + 0.3, 'feliz']]);
      bate.rot = mezcla(-24, 105, k); v.alfa = golpe(t, t0, 0.5) + golpe(t, t1, 0.5);
      r.hora = 12 + k * 0.4; r.rot = onda(t, 5) * 4 * k;
      ui.cifra('0.16', { t, desde: t1, x: 400, y: 630, tam: 250 }); ui.placa('SEGUNDOS', { t, desde: t1 + 0.12, x: 800, y: 670 });
      e.camara(t, [[0, { zoom: 1.05, y: 1010 }], [e.dur, { zoom: 1.17, y: 1050 }]]);
    };
  },
  cerebro(e) {
    e.fondo('cuarto');
    const c = e.pon(D.cama({ x: 590, y: 1660, ancho: 760, color: '#d3506a' }));
    const s = e.pon(D.conCara(D.cerebro({ x: 460, y: 1275, alto: 330, z: 1 }), { y: 6, r: 78, cara: 'dormido' }));
    const ojo = e.pon(D.figura((q) => { D.tubo(q, [[-34, 96], [-44, 210]], '#f6f1e4', 22); D.tubo(q, [[34, 96], [44, 210]], '#f6f1e4', 22); D.ovalo(q, 0, 0, 112, 112, '#ffffff'); D.ovalo(q, 26, -4, 52, 52, '#2f7fe0', { plano: 1 }); D.ovalo(q, 32, -4, 26, 26, D.TINTA, { plano: 1 }); D.ovalo(q, 42, -20, 9, 9, '#fff', { plano: 1 }); }, { x: 170, y: 1470, sombra: 110, z: 2 }));
    const r = e.pon(D.reloj({ x: 870, y: 1010, alto: 230 }));
    const t1 = e.cuando('décima');
    return (t, ui) => {
      const d = t > t1; s.laCara = d ? 'susto' : 'dormido'; s.salto = golpe(t, t1, 0.45) * 90; s.esc = (330 / 300) * (1 + onda(t, 0.5) * 0.02);
      ojo.x = mezcla(-160, 190, suave(t, 0, 0.7)); ojo.salto = Math.abs(onda(t, 2.6)) * 46; ojo.ex = 1; r.hora = 3 + t * 0.1; r.rot = golpe(t, t1, 0.6) * onda(t, 9) * 14;
      if (!d) for (const i of [0, 1, 2]) { const k = (t * 0.6 + i / 3) % 1; ui.detras((q) => { q.globalAlpha = 1 - k; D.texto(q, 'Z', 600 + k * 120 + i * 8, 1150 - k * 260, 60 + k * 50, '#cfd6ff', { borde: '#2b2a6b', grosor: 12 }); }); }
      ui.placa('LLEGA TARDE', { t, desde: e.cuando('tarde'), y: 800, fondo: '#a81c38' });
      e.camara(t, [[0, { zoom: 1 }], [t1, { zoom: 1.08, y: 1040 }], [e.dur, { zoom: 1.2, x: 510, y: 1090 }]]);
    };
  },
  desfase(e) {
    e.fondo('liso', { color: '#1f4f8f' });
    const v = e.pon(D.velocidad({ y: 780, alto: 560 }));
    const a = e.pon(D.pelota({ x: 220, y: 1120, alto: 240 })), b = e.pon(D.pelota({ x: 220, y: 1120, alto: 300, z: 2, fuego: 180 }));
    const ojo = e.pon(D.persona({ x: 230, y: 2440, alto: 1050, camisa: '#f0a02b', mira: 1 })).cara('duda').pose('señala');
    const t0 = e.cuando('ya'), t1 = e.cuando('15');
    const regla = e.pon(D.figura((c) => { const w = 560 * regla.k; if (w < 30) return; D.caja(c, 0, 0, w, 74, '#ffd35c', 10); for (let x = 20; x < w - 8; x += 36) D.linea(c, [[x, 6], [x, x % 180 < 40 ? 40 : 24]], '#8a5a10', 5); }, { x: 230, y: 1290, borde: 7 })); regla.k = 0;
    return (t, ui) => {
      const k = suave(t, t0, t0 + 0.35); b.x = mezcla(220, 800, k); b.gira = t * 800; b.visible = t > t0 - 0.05; a.alfa = 1 - 0.55 * k; a.gira = 20; v.alfa = 0.4 + 0.6 * k; regla.k = suave(t, t0 + 0.3, t1);
      a.x = 220 + (1 - suave(t, 0, 0.3)) * -500; ojo.mirar(mezcla(0, 1, k), -0.6).caras(t, [[0, 'duda'], [t0 + 0.2, 'susto']]);
      ui.placa('LA VES AQUÍ', { t, desde: e.cuando('ahí'), x: 270, y: 900, tam: 46 }); ui.placa('VA POR ACÁ', { t, desde: t0 + 0.3, x: 790, y: 860, tam: 46, fondo: '#a81c38' });
      ui.cifra('15', { t, desde: t1, x: 640, y: 1560, tam: 300 }); ui.placa('PIES', { t, desde: t1 + 0.15, x: 850, y: 1600 });
      e.camara(t, [[0, { zoom: 1 }], [e.dur, { zoom: 1.06, x: 560 }]]);
    };
  },
  ojos(e) {
    e.fondo('rayos', { color: '#6a3fd0' });
    const t0 = e.cuando('rápido'), t1 = e.cuando('no'); let k = 0, mareo = 0, T = 0;
    const cara = e.pon(D.figura((c) => { for (const s of [-1, 1]) { const x = s * 235; D.ovalo(c, x, 0, 220, 235, '#ffffff', { borde: D.TINTA, grosor: 16 }); if (mareo) D.linea(c, Array.from({ length: 60 }, (_, i) => { const a = i * 0.36 + T * 9 * s, r = 5 + i * 2.7; return [x + Math.cos(a) * r, Math.sin(a) * r]; }), D.TINTA, 17); else { const px = x + mezcla(-105, 105, k); D.ovalo(c, px, 20, 96, 96, '#2f7fe0', { plano: 1 }); D.ovalo(c, px, 20, 52, 52, D.TINTA, { plano: 1 }); D.ovalo(c, px + 26, -8, 19, 19, '#fff', { plano: 1 }); } D.linea(c, [[x - 150, -285 - s * 14], [x + 150, -285 + s * 14]], D.TINTA, 34); } }, { x: 540, y: 1010 }));
    const b = e.pon(D.pelota({ alto: 170, y: 1440, z: 2, fuego: 180 }));
    return (t, ui) => {
      T = t; k = suave(t, 0.1, t0); mareo = t > t1; const z = t < t0 ? k * 0.62 : 0.62 + lineal(t, t0, t0 + 0.22) * 0.9; b.x = mezcla(120, 1000, z); b.gira = t * 800; b.visible = t < t0 + 0.3;
      cara.rot = mareo ? onda(t, 1.6) * 5 : 0; cara.esc = 1 + golpe(t, t1) * 0.08;
      ui.placa('ÚLTIMOS 10 PIES', { t, desde: e.cuando('10'), hasta: t1, y: 1640 }); ui.sello('SE PERDIÓ', { t, desde: t1 + 0.1, y: 1570 });
      e.camara(t, [[0, { zoom: 1 }], [e.dur, { zoom: 1.1 }]]);
    };
  },
  quiebre(e) {
    e.fondo('escenario', { color: '#4a2a8f' });
    const p = e.pon(D.persona({ x: 540, y: 1895, alto: 1080, camisa: { tipo: 'bata', color: '#6a3fd0' }, gorra: { tipo: 'sombrero', color: '#4a2a8f' } }));
    const mesa = e.pon(D.figura((c) => { D.poli(c, [[-400, 0], [400, 0], [470, 460], [-470, 460]], '#8f1f4a'); D.caja(c, -430, -34, 860, 60, '#c4375f', 30); for (let x = -380; x < 400; x += 95) D.ovalo(c, x, 34, 14, 26, '#ffc62e', { plano: 1 }); D.poli(c, [[-110, -34], [110, -34], [80, -96], [-80, -96]], '#ffc62e'); }, { x: 540, y: 1560, z: 2 }));
    const b = e.pon(D.pelota({ x: 540, y: 1310, alto: 330, z: 3 })); const ch = e.pon(D.particulas('chispas', { z: 4 })), d = e.pon(D.destello({ x: 540, y: 1310, z: 1, r: 520, desde: e.cuando('Adivinando'), dur: 0.8 }));
    const t1 = e.cuando('Adivinando');
    return (t, ui) => {
      const k = suave(t, t1 - 0.1, t1 + 0.2); p.poses(t, [[0, 'encoge'], [t1 - 0.1, 'celebra']]).caras(t, [[0, 'duda'], [t1, 'gana']]); ch.alfa = k; b.gira = t * 40; b.salto = 20 + onda(t, 0.6) * 14;
      ui.detras((c) => D.brillo(c, 540, 1300, 620, '#b98aff', 0.35 + 0.45 * k)); ui.placa('¿CÓMO LE DAN?', { t, desde: e.cuando('cómo'), hasta: t1, y: 580 }); ui.cifra('ADIVINANDO', { t, desde: t1, y: 550, tam: 145 }); e.tiembla(t, t1);
      e.camara(t, [[0, { zoom: 1 }], [t1, { zoom: 1.05 }], [t1 + 0.3, { zoom: 1.16, y: 1090 }], [e.dur, { zoom: 1.2, y: 1090 }]]);
    };
  },
  calculo(e) {
    e.fondo('salon');
    const c = e.pon(D.conCara(D.cerebro({ x: 270, y: 1500, alto: 430, z: 2 }), { y: 10, r: 80, cara: 'picaro' }));
    const pies = e.pon(D.figura((q) => { for (const s of [-1, 1]) D.tubo(q, [[s * 46, -130], [s * 54, 0]], '#d97892', 26); }, { x: 270, y: 1730, sombra: 130, z: 1 }));
    const curva = e.pon(D.ruta([230, 770], [830, 980], { curva: -0.2, color: '#fff3b8' })), b = e.pon(D.pelota({ alto: 100, borde: 6, z: 3 }));
    const ojos = e.pon(D.figura((q) => { for (const s of [-1, 1]) { D.ovalo(q, s * 46, 0, 44, 50, '#fff', { borde: D.TINTA, grosor: 6 }); D.ovalo(q, s * 46 + 6, 6, 20, 20, D.TINTA, { plano: 1 }); } }, { x: 560, y: 1500, z: 5 }));
    const t0 = e.cuando('calcula'), tx = e.cuando('estar'), tb = e.cuando('brincan'); let kx = 0;
    e.pon(D.figura((q) => { if (kx > 0) { D.linea(q, [[-56 * kx, -56 * kx], [56 * kx, 56 * kx]], '#ff6b6b', 24); D.linea(q, [[56 * kx, -56 * kx], [-56 * kx, 56 * kx]], '#ff6b6b', 24); } }, { x: 830, y: 980, borde: 5, z: 2 }));
    return (t, ui) => {
      const k = suave(t, t0, tx); curva.avance = k; kx = rebote(t, tx); const q = 0.12 + 0.3 * suave(t, 0, e.dur); [b.x, b.y] = curva.punto(q); b.gira = t * 300;
      c.salto = Math.abs(onda(t, 1.1)) * 26; c.laCara = t < t0 ? 'serio' : t < tb ? 'picaro' : 'gana'; c.mira2 = [0.8, -0.6];
      const s = suave(t, tb, tb + 0.35); ojos.x = mezcla(600, 830, s); ojos.y = mezcla(1560, 860, s); ojos.salto = Math.sin(s * Math.PI) * 260 + Math.abs(onda(t, 1.4)) * 14; ojos.esc = 1.35;
      ui.placa('VA A CAER AQUÍ', { t, desde: tx, x: 760, y: 1190, tam: 50, fondo: '#a81c38' });
      e.camara(t, [[0, { zoom: 1 }], [tx, { zoom: 1.07, x: 570, y: 1000 }], [e.dur, { zoom: 1.14, x: 590, y: 1010 }]]);
    };
  },
  estudio(e) {
    e.fondo('laboratorio');
    const d = e.pon(D.persona({ x: 260, y: 1720, alto: 860, camisa: { tipo: 'bata', color: '#6cb8e8' }, pelo: 'moño', piel: '#8a5a3a', gafas: true })).cara('feliz');
    const c = e.pon(D.cerebro({ x: 745, y: 1130, alto: 470 })); let k = 0; c.con(D.figura((q) => { D.brillo(q, 96, 30, 90 * k, '#ffe14d', 1); D.ovalo(q, 96, 30, 30 * k, 24 * k, '#ffe14d', { borde: '#fff', grosor: 5 }); }, { borde: 0 }));
    const g = Array.from({ length: 6 }, (_, i) => e.pon(D.persona({ x: 520 + i * 92, y: 1740, alto: 330, piel: ['#15121c', '#8a5a3a', '#e2b08a'][i % 3], camisa: ['#e5484d', '#f0a02b', '#2fae74', '#2f7fe0', '#a05ad6', '#ff7fb0'][i], pelo: ['corto', 'afro', 'cola'][i % 3] })));
    const t0 = e.cuando('6'), t1 = e.cuando('encontraron');
    return (t, ui) => {
      d.poses(t, [[0, 'cintura'], [t1 - 0.2, 'señala']]).caras(t, [[0, 'feliz'], [t1, 'gana']]).hablar(t, 0, e.dur); g.forEach((p, i) => { p.esc = p.esc0 ??= p.esc; p.esc *= rebote(t, t0 - 0.3 + i * 0.08); p.salto = Math.abs(onda(t, 1.2, i * 0.17)) * 14; });
      k = rebote(t, t1); c.salto = onda(t, 0.5) * 12; ui.placa('BERKELEY, 2013', { t, desde: 0.2, y: 700 });
      e.camara(t, [[0, { zoom: 1 }], [t1, { zoom: 1.05, y: 1010 }], [e.dur, { zoom: 1.14, x: 580, y: 1030 }]]);
    };
  },
  remate(e) {
    e.fondo('estadio');
    const p = e.pon(bateador({ x: 430, y: 1760, alto: 1000 })); const bate = D.bate({ alto: 520 }); p.enMano('I', bate);
    const b = e.pon(D.pelota({ alto: 150, z: 3 })), d = e.pon(D.destello({ x: 830, y: 1200, r: 420, color: '#fff3b8', desde: e.cuando('futuro'), dur: 0.6, z: 4 })), f = e.pon(D.fuegos({ desde: e.cuando('futuro') + 0.35, z: -1 })), cf = e.pon(D.particulas('confeti', { desde: e.cuando('futuro') + 0.4, z: 5 }));
    const t1 = e.cuando('futuro');
    return (t, ui) => {
      const k = suave(t, t1 - 0.17, t1 + 0.07); p.poses(t, [[0, 'batear'], [t1 - 0.17, 'swing'], [t1 + 0.6, 'celebra']], 0.16).caras(t, [[0, 'serio'], [t1 - 0.2, 'bravo'], [t1 + 0.4, 'gana']]); bate.rot = mezcla(-24, 100, k); bate.visible = t < t1 + 0.62;
      const v = lineal(t, t1 - 0.6, t1), s = suave(t, t1, t1 + 0.9); b.visible = t > t1 - 0.6; b.x = t < t1 ? mezcla(1200, 830, v) : mezcla(830, 1010, s); b.y = t < t1 ? mezcla(1000, 1200, v) : mezcla(1200, 560, s); b.esc = (150 / 200) * (t < t1 ? 1 : 1 - 0.75 * s); b.gira = t * 900; b.fuego = t > t1 ? 120 : 0;
      p.salto = t > t1 + 0.6 ? Math.abs(onda(t, 1.3)) * 30 : 0; e.tiembla(t, t1, 30);
      ui.placa('¿BUEN OJO?', { t, desde: e.cuando('buen'), hasta: e.cuando('Es'), y: 660 }); ui.cifra('¡JONRÓN!', { t, desde: t1 + 0.35, y: 610, tam: 175 });
      e.camara(t, [[0, { zoom: 1.02 }], [t1, { zoom: 1.16, x: 580, y: 1080 }], [t1 + 0.5, { zoom: 1.0 }], [e.dur, { zoom: 1.06 }]]);
    };
  },
  comparte(e) {
    e.fondo('campo', { hora: 'tarde' });
    const p = e.pon(D.persona({ x: 330, y: 1700, alto: 900, mira: 1, camisa: { tipo: 'jersey', color: '#ffd35c', texto: 'LOS PANAS', numero: 8, tinta: '#a81c38' }, gorra: '#a81c38', pantalon: '#4a4f6b', barba: true }));
    const b = e.pon(D.conCara(D.bate({ x: 800, y: 1690, alto: 640, sombra: 40 }), { y: -335, r: 25, cara: 'triste' }));
    const t0 = e.cuando('poncha'), t1 = e.cuando('culpa');
    return (t, ui) => {
      p.poses(t, [[0, 'normal'], [t0, 'cabeza'], [t1 - 0.2, 'señala']]).caras(t, [[0, 'serio'], [t0, 'llanto'], [t1 - 0.2, 'bravo']]).hablar(t, t1 - 0.2, e.dur); p.salto = t > t1 ? Math.abs(onda(t, 2.6)) * 12 : 0;
      b.rot = 4 + onda(t, 0.7) * 3 + suave(t, t1, t1 + 0.3) * 7; b.laCara = t > t1 ? 'llanto' : 'preocupado';
      ui.placa('STRIKE 3', { t, desde: t0, hasta: t1 - 0.2, x: 700, y: 760, fondo: '#a81c38' }); ui.placa('¡FUE CULPA TUYA!', { t, desde: t1, x: 540, y: 620 });
      e.camara(t, [[0, { zoom: 1 }], [t1, { zoom: 1.05, y: 1000 }], [e.dur, { zoom: 1.16, x: 580, y: 1060 }]]);
    };
  },
};
