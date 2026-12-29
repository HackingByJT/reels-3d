// Lo que depende del sistema operativo: encontrar programas, lanzarlos, detenerlos y abrir ventanas.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const WIN = process.platform === 'win32';
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SKILL = path.join(RAIZ, 'reels-3d');
export const HOGAR = process.env.REELS_HOME || path.join(os.homedir(), '.reels-3d'), VIDEOS = process.env.REELS_VIDEOS || path.join(os.homedir(), 'reels-3d-videos');

// Solo DeepSeek usa API. Quitar estas variables garantiza que Claude y Codex trabajen con la cuenta de la persona y nunca cobren por una clave.
const CLAVES = /^(ANTHROPIC_|OPENAI_|CODEX_API_KEY$|DEEPSEEK_|CLAUDECODE$|CLAUDE_(?!CODE_GIT_BASH_PATH|CODE_OAUTH_TOKEN|CONFIG_DIR))/i;
export function entorno(extra = {}) {
  const e = {}; for (const [k, v] of Object.entries(process.env)) if (!CLAVES.test(k)) e[k] = v;
  return { ...e, REELS_HOME: HOGAR, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1', ...extra };
}

// En Windows, npm instala un .cmd que Node no puede abrir directo; se lee adónde apunta y se abre eso.
export function resolver(f) {
  if (!/\.(cmd|bat)$/i.test(f)) return [f];
  const m = [...fs.readFileSync(f, 'utf8').matchAll(/%(?:~dp0|dp0%)\\?([^"%]+\.(?:js|cjs|mjs|exe))"/gi)].filter((x) => !/^node\.exe$/i.test(x[1])).pop(); if (!m) return null;
  const d = path.join(path.dirname(f), m[1]); return !fs.existsSync(d) ? null : /\.exe$/i.test(d) ? [d] : [process.execPath, d];
}
export function buscar(nombre) {
  const dirs = [...(process.env.PATH || '').split(path.delimiter), path.join(os.homedir(), '.local/bin'), ...(WIN ? [path.join(process.env.APPDATA || '', 'npm')] : ['/opt/homebrew/bin', '/usr/local/bin']), path.join(HOGAR, 'cli/node_modules/.bin')];
  for (const d of dirs) if (d) for (const x of WIN ? ['.exe', '.cmd'] : ['']) { const f = path.join(d.replace(/^"|"$/g, ''), nombre + x); try { if (fs.statSync(f).isFile()) { const r = resolver(f); if (r) return r; } } catch {} }
  return null;
}
let _py, _version; export const piezas = () => python() && path.join(HOGAR, 'py' + _version);
export function python() {
  if (_py) return _py;
  for (const c of WIN ? [...['3.13', '3.12', '3.14', '3.11'].map((v) => ['py', '-' + v]), ['py', '-3'], ['python'], ['python3']] /* las más nuevas tardan en tener todas las piezas */ : [['python3'], ['python']]) { const r = spawnSync(c[0], [...c.slice(1), '-c', `import sys; print('version %d.%d' % sys.version_info[:2] if sys.version_info >= (3, 9) else 'vieja')`], { encoding: 'utf8', windowsHide: true }); const v = /version (\S+)/.exec(r.stdout || ''); if (r.status === 0 && v) { _version = v[1]; return (_py = c); } }
  return null;
}

export function matar(p) {
  if (!p || p.exitCode !== null || !p.pid) return;
  if (WIN) spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); else { try { process.kill(-p.pid, 'SIGTERM'); } catch { p.kill(); } }
}
export class Cancelado extends Error { constructor() { super('Cancelado'); } }
// Lanza un programa, entrega cada línea según sale y resuelve con {codigo, salida, error}.
export function correr(cmd, args, { cwd, entrada, linea, senal, env = entorno() } = {}) {
  return new Promise((si, no) => {
    if (senal?.aborted) return no(new Cancelado());
    const p = spawn(cmd[0], [...cmd.slice(1), ...args], { cwd, env, windowsHide: true, detached: !WIN, stdio: [entrada === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'] }), alAbortar = () => matar(p); senal?.addEventListener('abort', alAbortar);
    const lee = (s) => { let todo = '', resto = ''; s.setEncoding('utf8'); s.on('data', (d) => { todo = (todo + d).slice(-400000); const l = (resto + d).split(/\r?\n/); resto = l.pop(); l.forEach((x) => linea?.(x)); }); s.on('end', () => resto && linea?.(resto)); return () => todo; };
    const o = lee(p.stdout), e = lee(p.stderr); if (entrada !== undefined) { p.stdin.on('error', () => {}); p.stdin.end(entrada); }
    p.on('error', (x) => { senal?.removeEventListener('abort', alAbortar); no(x); });
    p.on('close', (codigo) => { senal?.removeEventListener('abort', alAbortar); senal?.aborted ? no(new Cancelado()) : si({ codigo, salida: o(), error: e() }); });
  });
}
export const reel = (args, op = {}) => { const py = python(); if (!py) throw new Error('Falta Python 3.9 o más nuevo. Instálalo desde python.org y vuelve a abrir la web.'); return correr(py, [path.join(SKILL, 'scripts/reel.py'), ...args], op); };

export function abrir(que) { const [c, a] = WIN ? ['explorer.exe', [que]] : process.platform === 'darwin' ? ['open', [que]] : ['xdg-open', [que]]; const p = spawn(c, a, { detached: true, stdio: 'ignore' }); p.on('error', () => {}); p.unref(); }
// Abre una ventana de terminal para que la persona inicie sesión ella misma, con el programa original.
export function terminal(nombre, cmd) {
  const linea = cmd.map((x) => `"${x}"`).join(' ');
  if (WIN) { const f = path.join(HOGAR, `entrar-${nombre}.bat`); fs.writeFileSync(f, `@echo off\r\nchcp 65001 >nul\r\ntitle Iniciar sesion\r\n${linea}\r\necho.\r\necho Ya puedes cerrar esta ventana y volver a la web.\r\npause >nul\r\n`); const p = spawn('cmd.exe', ['/d', '/s', '/c', `"start "" "${f}""`], { windowsVerbatimArguments: true, stdio: 'ignore', env: entorno() }); p.on('error', () => {}); return true; }
  if (process.platform === 'darwin') { const f = path.join(HOGAR, `entrar-${nombre}.command`); fs.writeFileSync(f, `#!/bin/bash\n${linea}\n`, { mode: 0o755 }); abrir(f); return true; }
  return false;
}
