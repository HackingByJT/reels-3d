// DeepSeek por su API (formato Messages). Es el único motor que usa clave. El modelo solo puede leer y escribir dentro de la carpeta del video.
import fs from 'node:fs'; import path from 'node:path'; import { HOGAR, Cancelado } from './sistema.mjs';
const BASE = process.env.REELS_DEEPSEEK_URL || 'https://api.deepseek.com', MODELO = 'deepseek-flash', AJUSTES = path.join(HOGAR, 'web.json');
const PRECIO = { nuevo: 0.3, cache: 0.006, salida: 1.2 }; // dólares por millón en hora pico (diciembre 2026); fuera de pico cuesta la mitad
const leeAjustes = () => { try { return JSON.parse(fs.readFileSync(AJUSTES, 'utf8')); } catch { return {}; } };
export const clave = () => leeAjustes().deepseek || '';
export function guardarClave(k) { fs.mkdirSync(HOGAR, { recursive: true }); fs.writeFileSync(AJUSTES, JSON.stringify({ ...leeAjustes(), deepseek: k || undefined }), { mode: 0o600 }); }
const MENSAJES = { 401: 'DeepSeek no reconoce la clave. Revísala en Ajustes.', 402: 'Tu cuenta de DeepSeek no tiene saldo. Recárgala y toca Continuar.', 429: 'DeepSeek está recibiendo demasiados pedidos. Espera un momento y toca Continuar.' };

export async function saldo(k = clave()) {
  const r = await fetch(BASE + '/user/balance', { headers: { authorization: 'Bearer ' + k }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(MENSAJES[r.status] || `DeepSeek respondió ${r.status}`);
  const j = await r.json(), b = j.balance_infos?.find((x) => +x.total_balance > 0) || j.balance_infos?.[0]; return { alcanza: !!j.is_available, texto: b ? `${b.total_balance} ${b.currency}` : 'sin saldo' };
}

const obj = (p) => ({ type: 'object', properties: Object.fromEntries(Object.entries(p).map(([k, d]) => [k, { type: 'string', description: d }])), required: Object.keys(p) });
const HERRAMIENTAS = [
  { name: 'leer_archivo', description: 'Lee un archivo de texto o una imagen (jpg, png) de la carpeta del video.', input_schema: obj({ ruta: 'Ruta relativa, por ejemplo guia/escenas.md' }) },
  { name: 'escribir_archivo', description: 'Crea o reemplaza un archivo completo. Solo reel.json y escenas.js.', input_schema: obj({ ruta: 'reel.json o escenas.js', contenido: 'Contenido completo del archivo' }) },
  { name: 'editar_archivo', description: 'Cambia un fragmento de un archivo sin reescribirlo. El fragmento debe aparecer exactamente una vez.', input_schema: obj({ ruta: 'reel.json o escenas.js', buscar: 'Texto exacto que está en el archivo', reemplazar: 'Texto nuevo' }) },
];
const imagen = (f) => ({ type: 'image', source: { type: 'base64', media_type: /png$/i.test(f) ? 'image/png' : 'image/jpeg', data: fs.readFileSync(f).toString('base64') } });
export function usar(carpeta, nombre, e) {
  const base = fs.realpathSync(carpeta), f = path.resolve(base, String(e.ruta || '')), rel = path.relative(base, f);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('Esa ruta está fuera de la carpeta del video.');
  if (nombre === 'leer_archivo') {
    if (!fs.existsSync(f)) throw new Error(`No existe ${rel}`); const real = path.relative(base, fs.realpathSync(f)); if (real.startsWith('..') || path.isAbsolute(real)) throw new Error('Esa ruta está fuera de la carpeta del video.');
    if (fs.statSync(f).isDirectory()) return fs.readdirSync(f).join('\n'); return /\.(jpe?g|png)$/i.test(f) ? [imagen(f)] : fs.readFileSync(f, 'utf8');
  }
  if (!['reel.json', 'escenas.js'].includes(rel)) throw new Error('Solo puedes escribir reel.json y escenas.js.');
  if (nombre === 'escribir_archivo') { fs.writeFileSync(f, String(e.contenido ?? '')); return 'Guardado.'; }
  if (nombre === 'editar_archivo') { const t = fs.readFileSync(f, 'utf8'), n = e.buscar ? t.split(e.buscar).length - 1 : 0; if (n !== 1) throw new Error(`El fragmento aparece ${n} veces; tiene que aparecer una.`); fs.writeFileSync(f, t.replace(e.buscar, () => e.reemplazar ?? '')); return 'Guardado.'; }
  throw new Error('Herramienta desconocida');
}

const espera = (ms, s) => new Promise((si, no) => { const t = setTimeout(si, ms); s?.addEventListener('abort', () => { clearTimeout(t); no(new Cancelado()); }, { once: true }); });
async function pedir(cuerpo, senal, avisa) {
  for (let i = 0; ; i++) {
    let r, vacio = true;
    try {
      r = await fetch(BASE + '/anthropic/v1/messages', { method: 'POST', signal: senal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + clave() }, body: JSON.stringify({ ...cuerpo, stream: true }) });
      if (r.ok) return await armar(r.body, (b) => { vacio = false; avisa(b); });
      const d = (await r.text()).slice(0, 300); if (![429, 500, 502, 503, 504].includes(r.status) || i >= 4) throw Object.assign(new Error(MENSAJES[r.status] || `DeepSeek respondió ${r.status}: ${d}`), { fatal: true });
    } catch (e) { if (senal?.aborted) throw new Cancelado(); if (e.fatal) throw e; if (i >= 4) throw new Error('Se perdió la conexión con DeepSeek. Revisa tu internet y toca Continuar.'); }
    await espera(Math.min(30000, 2000 * 2 ** i), senal);
  }
}
// Reconstruye el mensaje a partir del flujo de eventos, sin cambiar los bloques: hay que devolverlos tal como llegaron.
export async function armar(cuerpo, avisa = () => {}) {
  const m = { content: [], usage: {} }, json = {}, dec = new TextDecoder(); let resto = '', fin = false;
  const evento = (d) => {
    const c = m.content;
    if (d.type === 'message_start') Object.assign(m.usage, d.message?.usage);
    else if (d.type === 'content_block_start') { c[d.index] = d.content_block; if (d.content_block.type === 'tool_use') json[d.index] = ''; }
    else if (d.type === 'content_block_delta') { const b = c[d.index], x = d.delta; if (x.type === 'text_delta') b.text = (b.text || '') + x.text; else if (x.type === 'thinking_delta') b.thinking = (b.thinking || '') + x.thinking; else if (x.type === 'signature_delta') b.signature = (b.signature || '') + x.signature; else if (x.type === 'citations_delta') (b.citations ||= []).push(x.citation); else if (x.type === 'input_json_delta') json[d.index] = (json[d.index] ?? '') + x.partial_json; }
    else if (d.type === 'content_block_stop') { if (json[d.index]) { try { c[d.index].input = JSON.parse(json[d.index]); } catch { c[d.index].roto = true; } } avisa(c[d.index]); }
    else if (d.type === 'message_delta') { m.stop_reason = d.delta?.stop_reason; for (const [k, v] of Object.entries(d.usage || {})) if (v != null) m.usage[k] = v; }
    else if (d.type === 'message_stop') fin = true;
    else if (d.type === 'error') throw new Error(d.error?.message || 'DeepSeek cortó la respuesta');
  };
  for await (const t of cuerpo) { resto += dec.decode(t, { stream: true }); const l = resto.split(/\r?\n/); resto = l.pop(); for (const x of l) if (x.startsWith('data:')) { const s = x.slice(5).trim(); if (s && s !== '[DONE]') evento(JSON.parse(s)); } }
  if (!fin) throw new Error('DeepSeek cortó la respuesta'); m.content = m.content.filter(Boolean); return m;
}

export async function turno({ carpeta, sistema, mensaje, imagenes = [], sesion, investigar, avisa, senal }) {
  if (!clave()) throw new Error('Falta la clave de DeepSeek. Ponla en Ajustes.');
  const f = path.join(carpeta, 'build/deepseek.json'), M = sesion && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  const nuevo = [...imagenes.map(imagen), { type: 'text', text: mensaje }];
  if (M.at(-1)?.role === 'user') M.at(-1).content.push(...nuevo); else M.push({ role: 'user', content: nuevo }); // si un corte lo dejó esperando, sigue desde ahí
  const tools = [...HERRAMIENTAS, ...(investigar ? [{ type: 'deepseek_web_search', name: 'deepseek_web_search' }] : [])], uso = { tokens: 0, dolares: 0 };
  for (let paso = 0; paso < 60; paso++) {
    const r = await pedir({ model: MODELO, max_tokens: 64000, system: sistema, thinking: { type: 'enabled' }, output_config: { effort: 'high' }, tools, messages: M }, senal, (b) => {
      if (b.type === 'server_tool_use') avisa(b.input?.queries ? `Busca: ${b.input.queries.join(', ')}` : b.input?.url ? `Lee ${b.input.url}` : 'Busca en la web'); else if (b.type === 'tool_use') avisa(b.name === 'leer_archivo' ? `Lee ${b.input?.ruta}` : `Escribe ${b.input?.ruta}`);
    });
    const u = r.usage, cache = u.cache_read_input_tokens || 0, nuevo = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0), sale = u.output_tokens || 0; uso.tokens += cache + nuevo + sale; uso.dolares += (nuevo * PRECIO.nuevo + cache * PRECIO.cache + sale * PRECIO.salida) / 1e6;
    if (r.stop_reason === 'refusal') throw new Error('DeepSeek no quiso trabajar este tema. Prueba con otra idea o con otro motor.');
    if (r.stop_reason === 'max_tokens' || r.content.some((b) => b.roto)) { M.at(-1).content.push({ type: 'text', text: 'Tu respuesta anterior se cortó por larga. Hazlo por partes: escribe el archivo con menos texto y complétalo con editar_archivo.' }); continue; }
    M.push({ role: 'assistant', content: r.content }); const pide = r.content.filter((b) => b.type === 'tool_use');
    if (pide.length) M.push({ role: 'user', content: pide.map((b) => { let c; try { c = usar(carpeta, b.name, b.input || {}); } catch (e) { c = 'ERROR: ' + e.message; } return { type: 'tool_result', tool_use_id: b.id, content: c }; }) });
    fs.writeFileSync(f, JSON.stringify(M));
    if (!pide.length) return { texto: r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n'), sesion: 'api', uso };
  }
  throw new Error('DeepSeek dio demasiadas vueltas sin terminar. Toca Continuar o prueba con otro motor.');
}
