// Una función por escena de reel.json (mismo id). Se ejecuta una vez y devuelve (t, ui) => {...},
// que se llama en cada cuadro. t = segundos desde el inicio de la escena.
import * as M from 'motor/modelos.js';
import { PALETA, suave, rebote, golpe, entre, onda, mezcla } from 'motor/nucleo.js';

export default {
  gancho(e) {
    e.cielo('noche'); e.piso();
    const s = e.pon(M.signo({ pos: [0, 0, 0] }));
    const t1 = e.cuando('engancha');
    return (t, ui) => {
      s.scale.setScalar(rebote(t, 0.05)); s.rotation.y = onda(t, 0.3) * 0.4;
      e.tiembla(t, t1);
      e.tomas(t, [[0, ...e.vista({ centro: [0, 1, 0], ancho: 4 })], [e.dur, ...e.vista({ centro: [0, 1, 0], ancho: 2.8, giro: 10 })]]);
    };
  },
  idea(e) {
    e.cielo('atardecer'); e.piso();
    const b = e.pon(M.bombillo());
    const t1 = e.cuando('idea');
    return (t, ui) => {
      b.prende(suave(t, t1, t1 + 0.15));
      ui.etiqueta('primera idea', { t, desde: t1 });
      e.tomas(t, [[0, ...e.vista({ centro: [0, 0.6, 0], ancho: 2.6 })], [e.dur, ...e.vista({ centro: [0, 0.6, 0], ancho: 1.9 })]]);
    };
  },
};
