const $ = (s, d = document) => d.querySelector(s), E = { trabajos: [], motores: {}, taller: {}, acentos: {}, ajustes: {} };
let actual = null, forma = JSON.parse(localStorage.forma || '{}'), borrador = {}; // borrador: lo escrito y sin enviar de cada video
function h(tag, at = {}, ...hijos) { const e = document.createElement(tag); for (const [k, v] of Object.entries(at)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else if (v !== false && v != null) e.setAttribute(k, v); e.append(...hijos.flat(9).filter((x) => x || x === 0)); return e; }
async function api(ruta, datos) { const r = await fetch('/api/' + ruta, datos === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json', 'x-reels': '1' }, body: JSON.stringify(datos) }).catch(() => { throw new Error('La web se cerró. Vuelve a abrir Iniciar en tu carpeta de reels-3d.'); }), j = await r.json(); if (!r.ok) throw new Error(j.error); return j; }
let reloj; function avisa(m) { const a = $('#aviso'); a.textContent = m; a.hidden = false; clearTimeout(reloj); reloj = setTimeout(() => (a.hidden = true), 7000); }
const accion = (f) => async (ev) => { ev?.preventDefault?.(); const b = ev?.submitter || ev?.currentTarget; if (b) b.disabled = true; try { await f(ev); } catch (e) { avisa(e.message); } finally { if (b) b.disabled = false; } };
const video = () => E.trabajos.find((t) => t.id === actual), url = (t, q) => `/api/trabajos/${t.id}/${q}`, mayus = (s) => s[0].toUpperCase() + s.slice(1), hace = (t, q, d = {}) => api(`trabajos/${t.id}/${q}`, d);

// ---------- fotos y clips ----------
const subir = async (archivos, t) => { for (const a of archivos) { const r = await fetch(`/api/subir/${encodeURIComponent(a.name)}${t ? '?video=' + t.id : ''}`, { method: 'POST', headers: { 'x-reels': '1' }, body: a }).catch(() => { throw new Error(`No pude subir ${a.name}. Revisa que no pese demasiado.`); }), j = await r.json(); if (!r.ok) throw new Error(j.error); E.subidas = j; } };
function medios(t) { // sin t son los del video que se está por crear
  const lista = t ? t.medios : E.subidas || [], ruta = (n) => (t ? url(t, 'medio-' + encodeURIComponent(n)) : '/api/subidas/' + encodeURIComponent(n));
  const entra = h('input', { type: 'file', multiple: true, accept: '.jpg,.jpeg,.png,.webp,.mp4,.mov,.webm,.m4v', onchange: accion(async (ev) => { const fs = [...ev.target.files]; texto.textContent = 'Subiendo…'; try { await subir(fs, t); } finally { pinta(); } }) }), texto = h('b', {}, lista.length ? 'Agregar más' : 'Agregar fotos o clips');
  return h('div', { className: 'medios' }, lista.map((n) => h('figure', {}, /\.(mp4|mov|webm|m4v)$/.test(n) ? h('video', { src: ruta(n) + '#t=0.5', muted: true, preload: 'metadata', tabIndex: -1 }) : h('img', { src: ruta(n), alt: '' }), h('figcaption', {}, n), h('button', { type: 'button', 'aria-label': 'Quitar ' + n, onclick: accion(async () => { E.subidas = await api(`quitar${t ? '?video=' + t.id : ''}`, { nombre: n }); pinta(); }) }, 'Quitar'))),
    h('label', { className: 'subir' }, entra, texto, h('small', {}, 'JPG, PNG, WEBP, MP4, MOV o WEBM. Usa los que sean tuyos o tengas permiso de usar.')));
}

// ---------- crear ----------
const instala = (id) => accion(async (ev) => { ev.currentTarget.textContent = 'Instalando… 1 o 2 minutos'; try { E.motores = await api(`motor/${id}/instalar`, {}); } finally { pinta(); } });
// Abre la ventana de la cuenta y va mirando sola hasta que la persona entra
let esperando = null; const entra = (id) => accion(async () => {
  const r = await api(`motor/${id}/entrar`, {}); avisa(r.orden ? `Abre una terminal y escribe:\n${r.orden}` : 'Se abrió una ventana negra y tu navegador. Entra con tu cuenta y vuelve aquí: la página se da cuenta sola.');
  clearInterval(esperando); let n = 0; esperando = setInterval(async () => { if (++n > 60) return clearInterval(esperando); const m = await api('motor/revisar', {}).catch(() => null); if (m?.[id]?.listo) { clearInterval(esperando); E.motores = m; avisa(`Listo, ya entraste a ${m[id].nombre}.`); pinta(); } }, 5000);
});
const remedio = (id, m) => (m.listo ? null : m.falta === 'clave' ? h('button', { type: 'button', onclick: abreAjustes }, 'Poner la clave') : m.falta === 'instalar' ? h('button', { type: 'button', onclick: instala(id) }, `Instalar ${m.nombre}`) : h('button', { type: 'button', onclick: entra(id) }, 'Iniciar sesión'));
function falta(id) {
  const m = E.motores[id]; if (!m || m.listo) return null;
  const revisar = h('button', { type: 'button', onclick: accion(async () => { E.motores = await api('motor/revisar', {}); pinta(); }) }, 'Ya está, revisar');
  if (m.falta === 'clave') return h('div', { className: 'arreglo' }, h('p', {}, m.detalle + ' Créala en platform.deepseek.com y pégala en Ajustes. Se guarda solo en esta computadora.')); // el botón está en la tarjeta
  if (m.falta === 'instalar') return h('div', { className: 'arreglo' }, h('p', {}, m.detalle + ' Toca Instalar en su tarjeta; tarda uno o dos minutos.'), h('div', {}, revisar));
  return h('div', { className: 'arreglo' }, h('p', {}, m.detalle + ' Toca Iniciar sesión en su tarjeta: se abre una ventana aparte donde entras tú mismo; esta web nunca ve tu contraseña.'), h('div', {}, revisar));
}
let sonido; function crear() {
  const g = (k, v) => { forma[k] = v; localStorage.forma = JSON.stringify(forma); }, listo = E.taller.listo; forma.motor ||= Object.keys(E.motores).find((k) => E.motores[k].listo) || 'claude'; forma.acento = E.acentos[forma.acento] ? forma.acento : 'neutro'; forma.genero ||= 'hombre'; forma.estilo ||= '3d'; forma.duracion ||= 'corto';
  const f = h('form', { style: 'display:grid;gap:28px', onsubmit: accion(async () => { const t = await api('trabajos', { idea: forma.idea, motor: forma.motor, acento: forma.acento, genero: forma.genero, estilo: forma.estilo, duracion: forma.duracion }); if (forma.estilo === '2d') E.subidas = []; g('idea', ''); mete(t); ve(t.id); }) },
    h('h1', {}, '¿Qué quieres explicar?'),
    h('textarea', { id: 'idea', required: true, maxLength: 4000, value: forma.idea || '', 'aria-label': 'Tu idea', placeholder: 'Por qué los gatos amasan antes de dormir', oninput: (e) => g('idea', e.target.value) }),
    h('fieldset', {}, h('legend', {}, 'Cómo se ve'), h('div', { className: 'motores par' }, [['3d', '3D', 'Caricatura con volumen: carros, animales, ciudad'], ['2d', '2D', 'Muñecos tipo sticker: historias, deportes, mapas y tus fotos']].map(([v, n, d]) => h('label', {}, h('input', { type: 'radio', name: 'estilo', value: v, checked: forma.estilo === v, onchange: () => { g('estilo', v); pinta(); } }), h('b', {}, n), h('small', {}, d))))),
    forma.estilo === '2d' && h('fieldset', {}, h('legend', {}, 'Tus fotos y clips, si quieres que salgan'), medios()),
    h('fieldset', {}, h('legend', {}, 'Cuánto dura'), h('div', { className: 'motores par' }, [['corto', 'Corto', 'De 45 a 65 segundos'], ['largo', 'Largo', 'Hasta 2 minutos y medio; tarda y gasta más']].map(([v, n, d]) => h('label', {}, h('input', { type: 'radio', name: 'duracion', value: v, checked: forma.duracion === v, onchange: () => { g('duracion', v); pinta(); } }), h('b', {}, n), h('small', {}, d))))),
    h('fieldset', {}, h('legend', {}, 'Quién lo escribe y lo anima'), h('div', { className: 'motores' }, Object.entries(E.motores).map(([k, m]) => h('div', { className: 'motor' }, h('label', { className: m.listo ? '' : 'falta' }, h('input', { type: 'radio', name: 'motor', value: k, checked: forma.motor === k, onchange: () => { g('motor', k); pinta(); $(`[name=motor][value=${k}]`)?.focus(); } }), h('b', {}, m.nombre), h('small', {}, m.detalle)), remedio(k, m))))),
    falta(forma.motor),
    listo && h('div', { className: 'voces' },
      h('label', {}, h('span', {}, 'Acento'), h('select', { onchange: (e) => g('acento', e.target.value) }, Object.keys(E.acentos).map((a) => h('option', { value: a, selected: a === forma.acento }, mayus(a))))),
      h('label', {}, h('span', {}, 'Voz'), h('select', { onchange: (e) => g('genero', e.target.value) }, ['hombre', 'mujer'].map((x) => h('option', { value: x, selected: x === forma.genero }, mayus(x))))),
      h('button', { type: 'button', onclick: accion(async () => { sonido?.pause(); sonido = new Audio('/api/voz/' + E.acentos[forma.acento][forma.genero === 'mujer' ? 1 : 0]); await sonido.play().catch(() => { throw new Error('No pude reproducir la voz. Revisa tu internet.'); }); }) }, 'Escuchar')),
    h('div', { className: 'fila' }, h('button', { className: 'fuerte', disabled: !listo || !E.motores[forma.motor]?.listo }, 'Escribir el guion'), h('span', { className: 'tenue' }, 'Lo lees y lo apruebas antes de hacer el video.')));
  return [preparando(), f];
}
function preparando() {
  const t = E.taller; if (t.listo) return null;
  if (t.error) return h('div', { className: 'arreglo' }, h('p', {}, 'La preparación no terminó:\n' + t.error), h('div', { className: 'fila' }, h('button', { onclick: accion(() => api('preparar', {})) }, 'Intentar otra vez')));
  return h('div', { className: 'arreglo', style: 'border-color:var(--ventana)' }, h('p', {}, 'Preparando el taller. Solo pasa la primera vez y tarda de 1 a 5 minutos; mientras, puedes ir escribiendo tu idea.'), h('ul', { className: 'pasos' }, (t.pasos || []).map((p) => h('li', {}, p))));
}

// ---------- un video ----------
const FASES = ['guion', 'aprobar', 'escenas', 'video'];
const camino = (t) => { const i = t.fase === 'listo' ? 4 : FASES.indexOf(t.fase); return h('ol', { className: 'camino' }, ['Guion', 'Tu visto bueno', 'Escenas', 'Video'].map((n, k) => h('li', { className: k < i ? 'hecho' : k === i ? 'ahora' : '', 'aria-current': k === i ? 'step' : null }, n))); };
const fuentes = (g) => g?.fuentes.length ? h('div', { style: 'display:grid;gap:10px' }, h('h2', {}, 'De dónde salen los datos'), h('ul', { className: 'fuentes' }, g.fuentes.map((f) => h('li', {}, f.dato, ' ', /^https?:\/\//.test(f.url) ? h('a', { href: f.url, target: '_blank', rel: 'noreferrer' }, new URL(f.url).hostname) : h('span', { className: 'tenue' }, '(sin enlace: verifícalo antes de publicar)'))))) : null;
const cambio = (t, ejemplo, boton) => h('form', { style: 'display:grid;gap:12px', onsubmit: accion(async () => { await hace(t, 'pedir', { texto: borrador[t.id]?.pide, textos: borrador[t.id]?.textos }); delete borrador[t.id]; }) }, h('label', {}, h('span', {}, 'Pide un cambio'), h('textarea', { rows: 2, required: true, placeholder: ejemplo, value: borrador[t.id]?.pide || '', oninput: (e) => ((borrador[t.id] ||= {}).pide = e.target.value) })), h('div', {}, h('button', {}, boton)));
const copiar = (texto) => h('button', { onclick: accion(async (ev) => { const b = ev.currentTarget; await navigator.clipboard.writeText(texto); b.textContent = 'Copiado'; setTimeout(() => (b.textContent = 'Copiar'), 1600); }) }, 'Copiar');
const laminas = (t) => t.laminas.length ? h('div', { className: 'laminas' }, t.laminas.map((l) => h('img', { src: url(t, l.n) + '?v=' + l.v, alt: 'Cuadros de las escenas' }))) : null;
function detalle(t) {
  const g = t.guion, extra = h('div', { className: 'fila tenue chico' }, `${E.motores[t.motor]?.nombre || t.motor}, ${t.estilo.toUpperCase()}, voz de ${t.genero}, acento ${t.acento}`, t.costo ? h('span', {}, `DeepSeek ha gastado unos $${t.costo < .01 ? '0.01' : t.costo.toFixed(2)} como máximo`) : null, h('button', { className: 'suave', onclick: accion(async () => { if (confirm('¿Borrar este video y todos sus archivos? No se puede recuperar.')) { await hace(t, 'borrar'); ve(null); } }) }, 'Borrar'));
  const cab = [h('h1', {}, g?.titulo || t.idea), camino(t)];
  if (t.error) return [...cab, h('div', { className: 'arreglo' }, h('p', {}, t.error), h('div', { className: 'fila' }, h('button', { className: 'fuerte', onclick: accion(() => hace(t, 'continuar')) }, 'Continuar'))), laminas(t), extra];
  if (t.trabajando) return [...cab, h('ul', { className: 'pasos' }, h('li', { className: 'pulso' }, (t.ahora || 'Trabajando') + (t.faltan && t.progreso != null ? `, faltan unos ${t.faltan > 90 ? Math.round(t.faltan / 60) + ' minutos' : t.faltan + ' segundos'}` : ''), t.progreso == null && h('span', { className: 'reloj', id: 'd' + (t.desde || 0) }, lleva(t.desde))), [...t.pasos].reverse().slice(1, 7).map((p) => h('li', {}, p))), h('div', { className: 'fila' }, h('button', { onclick: accion(() => hace(t, 'detener')) }, 'Detener'), h('span', { className: 'tenue' }, 'Puedes cerrar esta pestaña, pero no la ventana negra.')), laminas(t), extra];
  if (t.fase === 'aprobar') {
    const pal = g.escenas.reduce((n, e) => n + (borrador[t.id]?.textos?.[e.id] ?? e.texto).trim().split(/\s+/).length, 0);
    return [...cab, h('p', { className: 'tenue' }, `Lee el guion en voz alta y corrige lo que quieras. Tiene ${pal} palabras, unos ${Math.round(t.dur && t.palabras ? (t.dur * pal) / t.palabras : pal / 3 + 4)} segundos.`),
      h('ol', { className: 'guion' }, g.escenas.map((e) => h('li', {}, h('textarea', { rows: Math.ceil(e.texto.length / 62), 'aria-label': 'Escena ' + e.id, value: borrador[t.id]?.textos?.[e.id] ?? e.texto, oninput: (ev) => (((borrador[t.id] ||= {}).textos ||= {})[e.id] = ev.target.value) }), e.visual && h('small', {}, 'Se ve: ' + e.visual)))),
      fuentes(g), t.estilo === '2d' && h('div', { style: 'display:grid;gap:10px' }, h('h2', {}, 'Tus fotos y clips'), medios(t)), h('div', { className: 'fila' }, h('button', { className: 'fuerte', onclick: accion(async () => { await hace(t, 'aprobar', { textos: borrador[t.id]?.textos }); delete borrador[t.id]; }) }, 'Aprobar y hacer el video')), cambio(t, 'Que el gancho sea más gracioso', 'Reescribir'), extra];
  }
  const texto = [g?.caption, (g?.hashtags || []).map((x) => '#' + x.replace(/^#/, '')).join(' ')].filter(Boolean).join('\n\n');
  return [...cab, h('div', { className: 'fila' }, h('a', { href: url(t, 'video') + '?bajar', download: '' }, h('button', { className: 'fuerte', tabIndex: -1 }, 'Descargar el video')), h('button', { onclick: accion(() => hace(t, 'carpeta')) }, 'Abrir la carpeta')),
    t.respaldo && h('div', { className: 'arreglo' }, h('p', {}, 'El servicio de acentos no respondió, así que salió con la voz de respaldo, de hombre y mexicana. Con internet estable, pide cualquier cambio y se graba otra vez.')), t.avisos?.length ? h('div', { className: 'arreglo' }, h('p', {}, 'Revisa esto antes de publicar:\n' + t.avisos.join('\n'))) : null,
    h('p', {}, 'Escúchalo completo una vez antes de publicarlo: la voz puede tropezar con nombres y palabras de barrio.'),
    texto && h('div', { style: 'display:grid;gap:10px' }, h('div', { className: 'cuenta' }, h('h2', {}, 'Texto para publicar'), copiar(texto)), h('p', { className: 'caption' }, texto)), fuentes(g), t.estilo === '2d' && h('details', {}, h('summary', {}, 'Fotos y clips'), h('p', { className: 'tenue' }, 'Agrega uno y pide abajo dónde ponerlo.'), medios(t)), cambio(t, t.estilo === '2d' ? 'En la escena del estadio pon mi foto' : 'En la escena del carro pon una guagua', 'Cambiar el video'), extra];
}
function telefono(t) {
  if (!t) return [forma.estilo === '2d' ? h('img', { src: '/muestra2d.jpg', alt: 'Un reel 2D de ejemplo: un bateador en un estadio' }) : h('img', { src: '/muestra.jpg', alt: 'Un reel 3D de ejemplo: un perro persigue a un motorista' })];
  if (t.fase === 'listo' && !t.trabajando && t.video) return [h('video', { src: url(t, 'video') + '?v=' + t.terminado, controls: true, playsInline: true, preload: 'metadata' })];
  const l = t.laminas[0], fondo = l ? h('div', { className: 'lamina', style: `background-image:url("${url(t, l.n)}?v=${l.v}");background-size:600% 300%` }) : null;
  if (t.progreso != null) return [fondo, h('div', { className: 'carga', style: `height:${t.progreso}%` }), h('div', { className: 'por' }, t.progreso + '%')];
  return [fondo || h('div', { className: 'dice' + (t.trabajando ? ' pulso' : '') }, t.guion?.escenas[0].texto || t.idea)];
}
// escribir las escenas toma varios minutos sin novedades: que se note que sigue vivo
const lleva = (d) => { const m = Math.floor((Date.now() - d) / 60000); return d && m >= 1 ? ` (lleva ${m} min)` : ''; };
setInterval(() => document.querySelectorAll('.reloj').forEach((e) => { e.textContent = lleva(+e.id.slice(1)); }), 10000);
function galeria() { return E.trabajos.length ? [h('h2', {}, 'Tus videos'), h('div', { className: 'tiras' }, actual && h('button', { onclick: () => ve(null) }, 'Hacer uno nuevo'), E.trabajos.map((t) => h('button', { 'aria-current': t.id === actual, onclick: () => ve(t.id) }, t.guion?.titulo || t.idea.slice(0, 70), h('small', {}, t.error ? 'Detenido' : t.trabajando ? t.ahora || 'Trabajando' : t.fase === 'aprobar' ? 'Espera tu visto bueno' : 'Listo'))))] : []; }

// ---------- ajustes ----------
function abreAjustes() {
  const d = $('#ajustes'), a = E.ajustes || {}, m = E.motores.deepseek || {};
  d.replaceChildren(h('div', {}, h('div', { className: 'cuenta' }, h('h2', {}, 'Ajustes'), h('button', { className: 'suave', onclick: () => d.close() }, 'Cerrar')),
    h('form', { onsubmit: accion(async (ev) => { E.motores = await api('deepseek', { clave: ev.target.elements.clave.value }); avisa('Clave guardada'); abreAjustes(); pinta(); }) }, h('label', {}, h('span', {}, 'Clave de API de DeepSeek'), h('input', { type: 'password', name: 'clave', autocomplete: 'off', required: true, placeholder: m.pista ? 'Guardada, termina en ' + m.pista : 'sk-…' })), h('p', { className: 'tenue chico' }, `${m.detalle || ''} Se guarda solo en esta computadora. Claude y Codex no usan clave: trabajan con tu cuenta.`), h('div', { className: 'fila' }, h('button', {}, 'Guardar la clave'), m.pista && h('button', { type: 'button', className: 'suave', onclick: accion(async () => { E.motores = await api('deepseek', {}); abreAjustes(); pinta(); }) }, 'Quitarla'))),
    E.taller.listo && h('form', { onsubmit: accion(async (ev) => { const x = ev.target.elements; E.ajustes = await api('ajustes', { canal: x.canal.value, frase_cierre: x.frase.value, musica: x.musica.value, velocidad: x.velocidad.value }); d.close(); avisa('Ajustes guardados'); }) }, h('h2', {}, 'Tu canal'), h('div', { className: 'dos' }, h('label', {}, h('span', {}, 'Nombre'), h('input', { type: 'text', name: 'canal', value: a.canal || '', placeholder: '@tucanal', maxLength: 40 })), h('label', {}, h('span', {}, 'Frase del final'), h('input', { type: 'text', name: 'frase', value: a.frase_cierre || '', maxLength: 60 })), h('label', {}, h('span', {}, 'Música de fondo'), h('select', { name: 'musica' }, [['no', 'Sin música'], ['misterio', 'Misterio'], ['alegre', 'Alegre']].map(([v, n]) => h('option', { value: v, selected: v === a.musica }, n)))), h('label', {}, h('span', {}, 'Velocidad de la voz'), h('select', { name: 'velocidad' }, [[0, 'Tranquila'], [8, 'Normal'], [14, 'Rápida'], [20, 'Muy rápida']].map(([v, n]) => h('option', { value: v, selected: v === a.velocidad }, n))))), h('div', {}, h('button', { className: 'fuerte' }, 'Guardar')))));
  if (!d.open) d.showModal();
}

// ---------- pintar ----------
let firmaTel = ''; function pinta() {
  const t = video(), foco = document.activeElement, sel = foco?.matches?.('textarea,input,select') && $('#trabajo').contains(foco) ? [...$('#trabajo').querySelectorAll('textarea,input,select')].indexOf(foco) : -1, pos = sel >= 0 ? foco.selectionStart : 0;
  $('#trabajo').replaceChildren(...(t ? detalle(t) : crear()).flat(9).filter(Boolean)); if (sel >= 0) { const n = $('#trabajo').querySelectorAll('textarea,input,select')[sel]; n?.focus(); try { n?.setSelectionRange(pos, pos); } catch {} }
  const ft = JSON.stringify([t?.id, !t && forma.estilo, t?.fase, t?.trabajando, t?.progreso, t?.terminado, t?.laminas, t?.guion?.titulo]); if (ft !== firmaTel) { firmaTel = ft; $('#pantalla').replaceChildren(...telefono(t).filter(Boolean)); } $('#galeria').replaceChildren(...galeria());
}
const mete = (t) => { const i = E.trabajos.findIndex((x) => x.id === t.id); i < 0 ? E.trabajos.unshift(t) : (E.trabajos[i] = t); };
function ve(id) { actual = id; history.replaceState(null, '', id ? '#' + id : ' '); pinta(); scrollTo({ top: 0 }); }
$('.marca').onclick = (e) => { e.preventDefault(); ve(null); }; $('#abre-ajustes').onclick = abreAjustes;
async function carga() { Object.assign(E, await api('estado')); if (location.hash.length > 1 && E.trabajos.some((t) => t.id === location.hash.slice(1))) actual = location.hash.slice(1); pinta(); }
const oye = new EventSource('/api/eventos'), de = (n, f) => oye.addEventListener(n, (e) => f(JSON.parse(e.data))); let caida = false;
de('trabajo', (t) => { const antes = E.trabajos.find((x) => x.id === t.id), igual = JSON.stringify(antes) === JSON.stringify(t); mete(t); if (igual) return; if (t.id === actual) pinta(); else $('#galeria').replaceChildren(...galeria()); }); de('borrado', (id) => { E.trabajos = E.trabajos.filter((t) => t.id !== id); if (actual === id) actual = null; pinta(); }); de('motores', (m) => { E.motores = m; pinta(); }); de('taller', (t) => { E.taller = t; t.listo ? carga() : pinta(); });
oye.onerror = () => { if (!caida) avisa('La web se cerró. Vuelve a abrir Iniciar en tu carpeta de reels-3d.'); caida = true; }; oye.onopen = () => { if (caida) { caida = false; carga(); } }; carga().catch((e) => avisa(e.message));
