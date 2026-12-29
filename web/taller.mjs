// El camino de un video: guion → visto bueno → voz → escenas → revisión → video. Cada paso se guarda, así que un corte se retoma con Continuar.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { EventEmitter } from 'node:events'; import { pipeline } from 'node:stream/promises';
import { reel, piezas, Cancelado, SKILL, HOGAR, VIDEOS } from './sistema.mjs'; import { MOTORES } from './motores.mjs'; import * as I from './instrucciones.mjs';
export const eventos = new EventEmitter(); const trabajos = new Map(), activos = new Map();
const lee = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), carpeta = (t) => path.join(VIDEOS, t.id), firma = (f) => (fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : '');
const norma = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9%]/g, '');
const salida = (r) => (r.salida + r.error).replace(/\x1b\[[0-9;]*m/g, '').trim(), errores = (r) => salida(r).split(/\r?\n/).filter((l) => !/^\s+at |^\s*$/.test(l)).slice(-14).join('\n').slice(-3000);

export let acentos = {}; export const preparado = () => fs.existsSync(path.join(HOGAR, 'listo')) && !!piezas() && fs.existsSync(piezas());
export async function cargarAcentos() { const r = await reel(['voces', '--json']); if (r.codigo) throw new Error(errores(r)); acentos = JSON.parse(r.salida); }
export async function ajustes(cambios) { const a = cambios ? Object.entries(cambios).filter(([k]) => ['canal', 'frase_cierre', 'musica', 'velocidad'].includes(k)).map(([k, v]) => `${k}=${String(v).replace(/[\r\n]/g, ' ').slice(0, 80)}`) : [], r = await reel(['config', ...a]); if (r.codigo) throw new Error(errores(r)); const c = JSON.parse(r.salida.slice(0, r.salida.lastIndexOf('}') + 1)); return { canal: c.canal, frase_cierre: c.frase_cierre, musica: c.musica, velocidad: c.voz.velocidad }; }

export const METAS = { corto: [45, 65], largo: [65, 150] }, ESTILOS = ['3d', '2d'];

// ---- fotos y clips: esperan en subidas/ hasta que se crea el video, y luego viven en su carpeta medios/ ----
const SUBIDAS = path.join(HOGAR, 'subidas'), FOTO = /\.(jpe?g|png|webp)$/i, CLIP = /\.(mp4|mov|webm|m4v)$/i, TOPE = 20;
const listar = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => FOTO.test(f) || CLIP.test(f)).sort() : []);
export const subidas = () => listar(SUBIDAS); const medios = (t) => listar(path.join(carpeta(t), 'medios'));
const deposito = (t) => { if (!t) return SUBIDAS; if (activos.has(t.id)) throw new Error('Espera a que termine este paso.'); if (t.estilo !== '2d') throw new Error('Las fotos y clips van en los videos 2D.'); return path.join(carpeta(t), 'medios'); };
export async function recibe(nombre, flujo, t) {
  if (/\.hei[cf]$/i.test(nombre)) throw new Error('Esa foto es HEIC, el formato del iPhone. Guárdala como JPG y súbela otra vez.'); if (!FOTO.test(nombre) && !CLIP.test(nombre)) throw new Error('Sube fotos JPG, PNG o WEBP, o clips MP4, MOV o WEBM.');
  const d = deposito(t), ext = path.extname(nombre).toLowerCase(), base = path.basename(nombre, path.extname(nombre)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'archivo', max = CLIP.test(ext) ? 300e6 : 30e6;
  fs.mkdirSync(d, { recursive: true }); if (listar(d).length >= TOPE) throw new Error(`Caben hasta ${TOPE} fotos y clips por video.`); let n = base + ext; for (let i = 2; fs.existsSync(path.join(d, n)); i++) n = `${base}-${i}${ext}`;
  const f = path.join(d, n), tmp = `${f}.parte`; let van = 0; try {
    await pipeline(flujo, async function* (s) { for await (const b of s) { van += b.length; if (van > max) throw new Error(`Ese archivo pesa más de ${max / 1e6} MB. Recórtalo y súbelo otra vez.`); yield b; } }, fs.createWriteStream(tmp)); if (!van) throw new Error('Ese archivo está vacío.'); fs.renameSync(tmp, f);
  } catch (e) { fs.rmSync(tmp, { force: true }); throw e; }
  if (t) eventos.emit('cambio', vista(t)); return n;
}
export function quita(nombre, t) { const d = deposito(t); if (!listar(d).includes(nombre)) throw new Error('Ese archivo ya no está.'); fs.rmSync(path.join(d, nombre)); if (t) eventos.emit('cambio', vista(t)); }
export const subida = (n) => { if (!subidas().includes(n)) throw Object.assign(new Error('No está'), { codigo: 404 }); return path.join(SUBIDAS, n); };
// Lo que el modelo ve de cada archivo: una imagen de la foto, o 12 cuadros del clip con sus segundos.
async function verMedios(t, senal) {
  if (t.estilo !== '2d' || !medios(t).length) return {}; anota(t, 'Mira tus fotos y clips'); const r = await reel(['medios', carpeta(t)], { senal }); if (r.codigo) throw new Error(errores(r));
  return { nota: I.medios(salida(r).replaceAll(/\s+vista: .*/g, '')), imagenes: medios(t).map((n) => path.join(carpeta(t), 'build/vistas', n + '.jpg')) };
}

fs.mkdirSync(VIDEOS, { recursive: true });
for (const d of fs.readdirSync(VIDEOS)) try { const t = lee(path.join(VIDEOS, d, 'trabajo.json')); if (t.id !== d) continue; t.estilo ||= '3d'; t.duracion ||= 'corto'; if (t.trabajando) Object.assign(t, { trabajando: false, error: 'La web se cerró a mitad del trabajo. Toca Continuar para seguir donde iba.' }); trabajos.set(d, t); } catch {}
function guarda(t, c = {}) { Object.assign(t, c); fs.writeFileSync(path.join(carpeta(t), 'trabajo.json'), JSON.stringify(t, null, 1)); eventos.emit('cambio', vista(t)); }
const anota = (t, m) => { if (t.pasos.at(-1) === m) return; t.pasos = [...t.pasos.slice(-39), m]; guarda(t, { ahora: m, desde: Date.now() }); };
export function vista(t) {
  let g = null; try { const r = lee(path.join(carpeta(t), 'reel.json')); if (t.guionListo) g = { titulo: r.titulo, escenas: r.escenas.map((e) => ({ id: e.id, texto: e.texto, visual: e.visual || '' })), caption: r.caption || '', hashtags: r.hashtags || [], fuentes: (r.fuentes || []).map((f) => (typeof f === 'string' ? { dato: f, url: '' } : f)) }; } catch {}
  const { sesion, ...v } = t; return { ...v, guion: g, medios: medios(t), laminas: laminas(t).map((f) => ({ n: path.basename(f), v: Math.round(fs.statSync(f).mtimeMs) })) };
}
const laminas = (t) => { const b = path.join(carpeta(t), 'build'); return fs.existsSync(b) ? fs.readdirSync(b).filter((f) => /^storyboard\d+\.jpg$/.test(f)).sort().map((f) => path.join(b, f)) : []; };
export const lista = () => [...trabajos.values()].sort((a, b) => b.creado - a.creado).map(vista);
export const dame = (id) => { const t = trabajos.get(id); if (!t) throw Object.assign(new Error('Ese video ya no existe.'), { codigo: 404 }); return t; };
export function archivo(t, que) {
  if (que.startsWith('medio-') && medios(t).includes(que.slice(6))) return path.join(carpeta(t), 'medios', que.slice(6)); if (/^storyboard\d+\.jpg$/.test(que)) return path.join(carpeta(t), 'build', que); if (que === 'video' && t.video) return path.join(carpeta(t), 'salida', path.basename(t.video));
  throw Object.assign(new Error('No está'), { codigo: 404 });
}
export const rutaDe = carpeta;

// ---- una cosa a la vez: dibujar usa toda la computadora ----
let cola = Promise.resolve();
function lanza(t, fase, f) {
  if (activos.has(t.id)) throw new Error('Este video ya se está trabajando.');
  const c = new AbortController(); activos.set(t.id, c); guarda(t, { fase, trabajando: true, error: null, progreso: null, ahora: activos.size > 1 ? 'En espera: hay otro video en proceso' : 'Empezando' });
  cola = cola.then(async () => {
    try { if (c.signal.aborted) throw new Cancelado(); await f(c.signal); guarda(t, { trabajando: false, ahora: null, progreso: null }); }
    catch (e) { if (trabajos.has(t.id)) guarda(t, { trabajando: false, ahora: null, progreso: null, error: e instanceof Cancelado ? 'Lo detuviste. Toca Continuar para seguir donde iba.' : e.message }); if (!(e instanceof Cancelado)) console.error(`[${t.id}]`, e.message); }
    finally { activos.delete(t.id); }
  });
}
async function turno(t, mensaje, { nota, ...op }, senal) {
  const r = await MOTORES[t.motor].turno({ carpeta: carpeta(t), sistema: I.sistema(t), mensaje: mensaje + (nota || ''), sesion: t.sesion, senal, avisa: (m) => anota(t, m), gasta: (d) => guarda(t, { costo: (t.costo || 0) + d }), ...op });
  guarda(t, { sesion: r.sesion, nota: r.texto.slice(0, 600) }); return r.texto;
}
function sellaVoz(t) { const f = path.join(carpeta(t), 'reel.json'), r = lee(f); r.voz = { ...r.voz, id: acentos[t.acento][t.genero === 'mujer' ? 1 : 0], acento: t.acento }; delete r.voz.motor; r.estilo = t.estilo; r.duracion = t.duracion; fs.writeFileSync(f, JSON.stringify(r, null, 2)); }
async function revisaGuion(t, senal) {
  const f = path.join(carpeta(t), 'reel.json'); if (!fs.existsSync(f)) return 'No escribiste reel.json.';
  try { const r = lee(f); if (!Array.isArray(r.escenas) || !r.escenas.length) return 'reel.json no tiene escenas.'; if (r.escenas.some((e) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(e.id || ''))) return 'Los id de escena deben ser una palabra sin espacios, tildes ni guiones.'; sellaVoz(t); } catch (e) { return 'reel.json no es JSON válido: ' + e.message; }
  // escenas.js viejo no debe estorbar: aquí solo importa el guion
  const js = path.join(carpeta(t), 'escenas.js'), ap = js + '.aparte'; if (fs.existsSync(js)) fs.renameSync(js, ap);
  try {
    const v = salida(await reel(['validar', carpeta(t)], { senal })).split(/\r?\n/).filter((l) => /^\s*(✘|!|ERROR)/.test(l) && !/saldría de/.test(l)); if (v.some((l) => /✘|ERROR/.test(l))) return v.join('\n');
    // la duración se mide con la voz de verdad, no contando palabras
    anota(t, 'Mide cuánto dura con la voz'); const r = await reel(['voz', carpeta(t)], { senal }); if (r.codigo) throw new Error(errores(r)); const { dur } = lee(path.join(carpeta(t), 'build/linea_tiempo.json')), pal = lee(f).escenas.reduce((n, e) => n + e.texto.split(/\s+/).length, 0); guarda(t, { dur, palabras: pal });
    const [min, max] = METAS[t.duracion], ideal = max === 65 ? 60 : 135; if (dur < min || dur > max) v.push(`! Con la voz elegida dura ${Math.round(dur)} segundos y debe durar entre ${min} y ${max}. ${dur > max ? `Quita unas ${Math.ceil(pal * (1 - ideal / dur))} palabras: acorta frases o elimina la escena más floja, sin perder el dato principal` : `Agrega unas ${Math.ceil(pal * ((min + 7) / dur - 1))} palabras con otro dato que tenga fuente`}.`);
    return v.join('\n');
  } finally { if (fs.existsSync(ap)) fs.renameSync(ap, js); }
}
async function pulirGuion(t, senal) {
  for (let i = 0; i < 3; i++) { const a = await revisaGuion(t, senal); if (!a) return; if (i === 2) { if (/✘|ERROR|No escribiste|no es JSON|no tiene|Los id/.test(a)) throw new Error('El guion quedó con errores:\n' + a); return; } anota(t, 'Ajusta el guion'); await turno(t, I.arreglarGuion(a), { investigar: true }, senal); }
}

async function hacerGuion(t, senal) {
  const d = carpeta(t), g = path.join(d, 'guia'); fs.mkdirSync(path.join(d, 'build'), { recursive: true }); // la guía va dentro para que el modelo no necesite salir de su carpeta
  const dos = t.estilo === '2d'; for (const f of ['guion.md', 'escenas.md', ...(dos ? ['2d.md', 'catalogo2d.jpg'] : ['modelos.md', 'catalogo.jpg'])]) fs.cpSync(path.join(SKILL, 'referencias', f), path.join(g, f));
  for (const e of fs.readdirSync(path.join(SKILL, 'ejemplos'))) for (const f of (lee(path.join(SKILL, 'ejemplos', e, 'reel.json')).estilo === '2d') === dos ? ['reel.json', 'escenas.js', 'lamina.jpg'] : dos ? ['reel.json'] : []) fs.cpSync(path.join(SKILL, 'ejemplos', e, f), path.join(g, 'ejemplos', e, f));
  await turno(t, I.guion(t), { investigar: true, ...(await verMedios(t, senal)) }, senal); await pulirGuion(t, senal); guarda(t, { guionListo: true, fase: 'aprobar' });
}
async function animar(t, senal, encargo) {
  const d = carpeta(t), js = path.join(d, 'escenas.js'), build = (f) => path.join(d, 'build', f);
  const voz = async () => { anota(t, 'Graba la voz'); sellaVoz(t); const r = await reel(['voz', d], { senal }); if (r.codigo) throw new Error(errores(r)); const L = lee(build('linea_tiempo.json')); guarda(t, { respaldo: L.motor === 'piper', dur: L.dur }); return salida(r); };
  if (encargo) { const antes = firma(js) + firma(path.join(d, 'reel.json')); await turno(t, encargo, { investigar: true, ...(await verMedios(t, senal)) }, senal); if (antes === firma(js) + firma(path.join(d, 'reel.json')) && t.video) return; const a = await revisaGuion(t, senal); if (/✘|ERROR|No escribiste|no es JSON|no tiene|Los id/.test(a)) await pulirGuion(t, senal); }
  const tiempos = await voz();
  if (!fs.existsSync(js)) { anota(t, 'Dibuja las escenas'); await turno(t, I.animar(tiempos, t), await verMedios(t, senal), senal); }
  let arreglos = 0, miradas = 0;
  for (;;) {
    anota(t, 'Prueba las escenas'); for (const f of laminas(t)) fs.rmSync(f);
    let r = fs.existsSync(js) ? await reel(['validar', d], { senal }) : { codigo: 1, salida: 'No existe escenas.js', error: '' }; if (!r.codigo) r = await reel(['hoja', d], { senal });
    if (r.codigo) { if (++arreglos > 6) throw new Error('Las escenas siguen con errores después de varios intentos. Toca Continuar para probar otra vez.\n' + errores(r).slice(-400)); anota(t, 'Corrige las escenas'); await turno(t, I.arreglarEscenas(errores(r)), {}, senal); continue; }
    guarda(t); if (miradas >= 2) break; miradas++; anota(t, 'Mira cómo quedó'); const antes = firma(js); await turno(t, I.mirar(miradas), { imagenes: laminas(t) }, senal); if (firma(js) === antes) break;
  }
  return dibujar(t, senal);
}
async function dibujar(t, senal) {
  const d = carpeta(t), js = path.join(d, 'escenas.js');
  for (let i = 0; ; i++) {
    guarda(t, { fase: 'video' }); anota(t, 'Dibuja el video'); const r = await reel(['render', d], { senal, linea: (l) => { const m = l.match(/^(\d+)%\s+\(faltan ~(\d+) s\)/); if (m) guarda(t, { progreso: +m[1], faltan: +m[2] }); } }); if (r.codigo) throw new Error(errores(r));
    const v = salida(r).match(/^Video: (.+)$/m); if (!v) throw new Error('No encuentro el video terminado.'); anota(t, 'Revisa el video'); guarda(t, { progreso: null }); const q = await reel(['revisar', d], { senal }), malas = salida(q).split(/\r?\n/).filter((l) => /^\s*✘/.test(l));
    const visuales = malas.filter((l) => /negro|quieta/.test(l)); if (visuales.length && i === 0) { guarda(t, { fase: 'escenas' }); anota(t, 'Corrige lo que quedó quieto'); const antes = firma(js); await turno(t, I.arreglarVideo(visuales.join('\n')), {}, senal); if (firma(js) !== antes) { const h = await reel(['hoja', d], { senal }); if (h.codigo) await turno(t, I.arreglarEscenas(errores(h)), {}, senal); continue; } }
    return guarda(t, { fase: 'listo', video: path.basename(v[1].trim()), avisos: malas.map((l) => l.replace(/^\s*✘\s*/, '')), terminado: Date.now() });
  }
}

export function crear({ idea, motor, acento, genero, estilo = '3d', duracion = 'corto' }) {
  idea = String(idea || '').trim().slice(0, 4000); if (!idea) throw new Error('Escribe una idea.'); if (!Object.hasOwn(MOTORES, motor)) throw new Error('Elige con qué motor hacerlo.'); if (!Object.hasOwn(acentos, acento)) throw new Error('Elige un acento.'); if (!ESTILOS.includes(estilo)) throw new Error('Elige 2D o 3D.'); if (!Object.hasOwn(METAS, duracion)) throw new Error('Elige cuánto dura.');
  const f = new Date(), p = (n) => String(n).padStart(2, '0'), id = `${f.getFullYear()}-${p(f.getMonth() + 1)}-${p(f.getDate())}-${norma(idea.split(/\s+/).slice(0, 6).join(' ')).slice(0, 30) || 'reel'}-${crypto.randomBytes(2).toString('hex')}`, t = { id, idea, motor, acento, genero: genero === 'mujer' ? 'mujer' : 'hombre', estilo, duracion, creado: Date.now(), fase: 'guion', pasos: [] };
  fs.mkdirSync(carpeta(t), { recursive: true }); if (estilo === '2d') for (const n of subidas()) { const m = path.join(carpeta(t), 'medios'); fs.mkdirSync(m, { recursive: true }); fs.cpSync(path.join(SUBIDAS, n), path.join(m, n)); fs.rmSync(path.join(SUBIDAS, n)); } // copiar y no mover: pueden estar en discos distintos
  trabajos.set(id, t); lanza(t, 'guion', (s) => hacerGuion(t, s)); return vista(t);
}
export function pedir(t, texto) {
  texto = String(texto || '').trim().slice(0, 4000); if (!texto) throw new Error('Escribe qué quieres cambiar.');
  if (t.fase === 'aprobar') lanza(t, 'guion', async (s) => { await turno(t, I.cambiarGuion(texto), { investigar: true, ...(await verMedios(t, s)) }, s); await pulirGuion(t, s); guarda(t, { fase: 'aprobar' }); });
  else if (t.fase === 'listo') { guarda(t, { encargo: texto }); lanza(t, 'escenas', async (s) => { await animar(t, s, I.cambiarVideo(texto)); guarda(t, { fase: 'listo', encargo: null }); }); } else throw new Error('Espera a que termine este paso.');
}
export async function editar(t, textos) { // cambios a mano en el guion
  if (t.fase !== 'aprobar' || activos.has(t.id)) throw new Error('El guion ya no se puede editar aquí.'); const f = path.join(carpeta(t), 'reel.json'), r = lee(f);
  for (const e of r.escenas) { const n = textos?.[e.id]; if (typeof n !== 'string' || !n.trim() || n.trim() === e.texto) continue; e.texto = n.trim().replace(/\s+/g, ' ').slice(0, 600); delete e.decir; const ws = e.texto.split(' ').map(norma), dice = (x) => x.split(/\s+/).every((w) => ws.includes(norma(w)));
    e.resaltar = (e.resaltar || []).filter(dice); e.sfx = (e.sfx || []).filter((s) => typeof s[1] !== 'string' || ws.includes(norma(s[1].split('#')[0]))); }
  fs.writeFileSync(f, JSON.stringify(r, null, 2)); guarda(t);
}
export function aprobar(t) { if (t.fase !== 'aprobar') throw new Error('Este guion ya se aprobó.'); lanza(t, 'escenas', (s) => animar(t, s)); }
export function continuar(t) {
  if (!t.error) throw new Error('No hay nada que continuar.');
  if (!t.guionListo) lanza(t, 'guion', (s) => hacerGuion(t, s)); else if (t.fase === 'guion') guarda(t, { fase: 'aprobar', error: null });
  else if (t.fase === 'video') lanza(t, 'video', async (s) => { await dibujar(t, s); guarda(t, { fase: 'listo', encargo: null }); }); // las escenas ya están: solo falta dibujar, sin gastar del modelo
  else lanza(t, 'escenas', async (s) => { await animar(t, s, t.encargo ? I.cambiarVideo(t.encargo) : null); guarda(t, { fase: 'listo', encargo: null }); });
}
export const detener = (t) => activos.get(t.id)?.abort();
export function borrar(t) { detener(t); trabajos.delete(t.id); const d = carpeta(t); setTimeout(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }), activos.has(t.id) ? 1500 : 0); eventos.emit('borrado', t.id); }
export const ocupado = () => activos.size > 0; export const detenerTodo = () => activos.forEach((c) => c.abort());
