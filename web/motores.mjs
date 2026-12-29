// Los tres motores con la misma forma: estado() dice si está listo y turno() hace un encargo. Claude y Codex usan el programa y la cuenta de la persona; DeepSeek, la API.
import fs from 'node:fs'; import path from 'node:path'; import { buscar, correr, entorno, terminal, HOGAR } from './sistema.mjs'; import * as ds from './deepseek.mjs';
const corto = (s, n = 110) => (s = String(s || '').replace(/\s+/g, ' ').trim()).length > n ? s.slice(0, n - 1) + '…' : s;
const ultima = (s) => s.split('\n').filter((l) => l.trim() && !/^WARNING/.test(l)).slice(-3).join(' ');
const json = (l) => { try { return JSON.parse(l); } catch { return null; } };

const claude = {
  nombre: 'Claude', paquete: '@anthropic-ai/claude-code', entrar: ['auth', 'login'],
  async estado() {
    const c = buscar('claude'); if (!c) return { falta: 'instalar', detalle: 'No encuentro Claude Code en esta computadora.' };
    const j = json((await correr(c, ['auth', 'status'])).salida.trim()) || {}; if (!j.loggedIn) return { falta: 'entrar', detalle: 'Falta iniciar sesión con tu cuenta de Claude.' };
    if (!['claude.ai', 'oauth_token'].includes(j.authMethod)) return { falta: 'entrar', detalle: 'Claude Code está usando una clave de API. Inicia sesión con tu plan.' };
    return { listo: true, detalle: 'Usa tu plan de Claude' };
  },
  async turno({ carpeta, sistema, mensaje, imagenes = [], sesion, investigar, avisa, senal }) {
    const h = ['Read', 'Write', 'Edit', 'Glob', 'Grep', ...(investigar ? ['WebSearch', 'WebFetch'] : [])]; let fin = null, id = sesion;
    const r = await correr(buscar('claude'), ['-p', '--output-format', 'stream-json', '--verbose', '--permission-mode', 'acceptEdits', '--tools', h.join(','), ...(investigar ? ['--allowedTools', 'WebSearch,WebFetch'] : []), '--strict-mcp-config', '--setting-sources', '', '--disable-slash-commands', '--append-system-prompt', sistema, ...(sesion ? ['--resume', sesion] : [])], {
      cwd: carpeta, senal, env: entorno(), entrada: mensaje + (imagenes.length ? '\n\nAbre estas imágenes con Read y míralas:\n' + imagenes.map((f) => '- ' + path.relative(carpeta, f).replaceAll('\\', '/')).join('\n') : ''),
      linea(l) {
        const j = json(l); if (!j) return; if (j.session_id) id = j.session_id; if (j.type === 'result') fin = j;
        if (j.type === 'assistant') for (const b of j.message?.content || []) if (b.type === 'tool_use') { const i = b.input || {}; avisa(b.name === 'WebSearch' ? `Busca: ${corto(i.query)}` : b.name === 'WebFetch' ? `Lee ${corto(i.url)}` : /Write|Edit/.test(b.name) ? `Escribe ${path.basename(i.file_path || '')}` : b.name === 'Read' ? `Lee ${path.basename(i.file_path || '')}` : 'Revisa la carpeta'); }
      },
    });
    if (!fin || fin.is_error || r.codigo) throw new Error('Claude no pudo seguir: ' + corto(fin?.result || ultima(r.error) || `se cerró con el código ${r.codigo}`, 400));
    return { texto: fin.result || '', sesion: id };
  },
};

const codex = {
  nombre: 'Codex', paquete: '@openai/codex', entrar: ['login'],
  async estado() {
    const c = buscar('codex'); if (!c) return { falta: 'instalar', detalle: 'No encuentro Codex en esta computadora.' };
    const r = await correr(c, ['login', 'status']), t = r.salida + r.error; if (r.codigo) return { falta: 'entrar', detalle: 'Falta iniciar sesión con tu cuenta de ChatGPT.' };
    if (/api key/i.test(t)) return { falta: 'entrar', detalle: 'Codex está usando una clave de API. Inicia sesión con ChatGPT.' };
    return { listo: true, detalle: 'Usa tu plan de ChatGPT' };
  },
  async turno({ carpeta, sistema, mensaje, imagenes = [], sesion, investigar, avisa, senal }) {
    let id = sesion, texto = '', falla = '';
    const comunes = ['--json', '--skip-git-repo-check', '--web-search', investigar ? 'live' : 'disabled', ...imagenes.flatMap((f) => ['--image', f])];
    const r = await correr(buscar('codex'), ['exec', '--sandbox', 'workspace-write', '-C', carpeta, ...(sesion ? ['resume', ...comunes, sesion, '-'] : [...comunes, '-'])], {
      cwd: carpeta, senal, env: entorno(), entrada: sesion ? mensaje : `${sistema}\n\n---\n\n${mensaje}`,
      linea(l) {
        const j = json(l); if (!j) return; const i = j.item || {};
        if (j.type === 'thread.started') id = j.thread_id; else if (j.type === 'turn.failed') falla = j.error?.message || 'falló'; else if (j.type === 'error') falla ||= j.message || '';
        else if (j.type === 'turn.completed') falla = ''; else if (j.type === 'item.completed' && i.type === 'agent_message') texto = i.text;
        else if (j.type === 'item.completed' && i.type === 'web_search') avisa(`Busca: ${corto(i.query)}`); else if (j.type === 'item.completed' && i.type === 'file_change') avisa(`Escribe ${(i.changes || []).map((c) => path.basename(c.path)).join(', ')}`); else if (j.type === 'item.started' && i.type === 'command_execution') avisa('Lee la guía y sus archivos');
      },
    });
    if (falla || r.codigo) throw new Error('Codex no pudo seguir: ' + corto(json(falla)?.error?.message || falla || ultima(r.error) || `se cerró con el código ${r.codigo}`, 400));
    return { texto, sesion: id };
  },
};

const deepseek = {
  nombre: 'DeepSeek',
  async estado() { const k = ds.clave(); if (!k) return { falta: 'clave', detalle: 'Falta tu clave de API de DeepSeek.' }; try { const s = await ds.saldo(); return s.alcanza ? { listo: true, detalle: `Usa la API. Saldo: ${s.texto}`, pista: k.slice(-4) } : { falta: 'clave', detalle: 'Tu cuenta de DeepSeek no tiene saldo.', pista: k.slice(-4) }; } catch (e) { return { falta: 'clave', detalle: e.message, pista: k.slice(-4) }; } },
  turno: ds.turno,
};
export const MOTORES = { claude, codex, deepseek };
export const estados = async () => Object.fromEntries(await Promise.all(Object.entries(MOTORES).map(async ([k, m]) => [k, { nombre: m.nombre, ...(await m.estado().catch((e) => ({ falta: 'instalar', detalle: e.message }))) }])));
export async function instalar(id) { // en la carpeta de la web, sin tocar el resto del sistema
  const npm = buscar('npm'); if (!npm) throw new Error('Falta Node.js con npm.'); fs.mkdirSync(path.join(HOGAR, 'cli'), { recursive: true });
  const r = await correr(npm, ['install', '--no-audit', '--no-fund', '--prefix', path.join(HOGAR, 'cli'), MOTORES[id].paquete]); if (r.codigo) throw new Error('No se pudo instalar: ' + corto(r.error, 300));
}
export function entrar(id) { const m = MOTORES[id], c = [...buscar(id), ...m.entrar]; return terminal(id, c) ? null : c.join(' '); }
