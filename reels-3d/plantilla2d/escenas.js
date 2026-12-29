// Una función por escena de reel.json (mismo id). Se ejecuta una vez y devuelve (t, ui) => {...},
// que se llama en cada cuadro. t = segundos desde el inicio de la escena. Todo en píxeles: 1080 × 1920, y hacia abajo.
import * as D from 'motor/dos.js';
import { suave, rebote, golpe, entre, onda, mezcla } from 'motor/nucleo.js';

export default {
  gancho(e) {
    e.fondo('calle');
    const p = e.pon(D.persona({ x: 540, y: 1680, alto: 900, camisa: { tipo: 'franela', color: '#f0a02b' } })).cara('duda');
    const t1 = e.cuando('engancha');
    return (t, ui) => {
      p.poses(t, [[0, 'piensa'], [t1, 'celebra']]).caras(t, [[0, 'duda'], [t1, 'sorpresa']]);
      e.tiembla(t, t1);
      e.camara(t, [[0, { zoom: 1 }], [e.dur, { zoom: 1.12, y: 1000 }]]);
    };
  },
  idea(e) {
    e.fondo('rayos', { color: '#2f6fd6' });
    const b = e.pon(D.bombillo({ x: 540, y: 1420, alto: 620 }));
    const t1 = e.cuando('idea');
    return (t, ui) => {
      b.prende = suave(t, t1, t1 + 0.15); b.esc = (620 / 300) * rebote(t, 0);
      ui.placa('PRIMERA IDEA', { t, desde: t1, y: 1580 });
    };
  },
};
