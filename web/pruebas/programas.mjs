// Instala los programas reales de Claude y Codex como lo hace la web y comprueba que los encuentra, los abre y sabe que falta iniciar sesión.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'casa ñ ')); Object.assign(process.env, { REELS_HOME: path.join(casa, 'hogar'), HOME: casa, USERPROFILE: casa, APPDATA: path.join(casa, 'AppData'), ANTHROPIC_API_KEY: 'sk-ant-no-debe-usarse', OPENAI_API_KEY: 'sk-no-debe-usarse' });
const YA = !!process.env.CLAUDECODE; // dentro de Claude Code ya hay sesión
const { instalar, estados, MOTORES } = await import('../motores.mjs'), { buscar, correr, python, entorno, terminal, WIN } = await import('../sistema.mjs');
assert(python(), 'encuentra Python'); assert(!('ANTHROPIC_API_KEY' in entorno()) && !('OPENAI_API_KEY' in entorno()), 'las claves no llegan a Claude ni a Codex');
await instalar('claude'); await instalar('codex');
for (const k of ['claude', 'codex']) { const c = buscar(k); assert(c, 'encuentra ' + k); const r = await correr(c, ['--version']); console.log(' ', c.map((x) => path.basename(x)).join(' '), '→', (r.salida || r.error).trim().split('\n').pop()); assert.equal(r.codigo, 0); }
const e = await estados(); console.log(e); const nuevos = YA ? ['codex'] : ['claude', 'codex']; for (const k of nuevos) assert.equal(e[k].falta, 'entrar', k); assert.equal(e.deepseek.falta, 'clave');
for (const k of nuevos) await assert.rejects(MOTORES[k].turno({ carpeta: casa, sistema: 'Responde "hola" y ya.', mensaje: 'di hola', avisa() {} }), (x) => { console.log(`  ${k} sin sesión →`, x.message.slice(0, 160)); return true; });
if (WIN) { // la ventana donde la persona inicia sesión
  const js = path.join(casa, 'una carpeta.js'), marca = path.join(casa, 'marca.txt'); fs.writeFileSync(js, `require('fs').writeFileSync(${JSON.stringify(marca)}, process.env.ANTHROPIC_API_KEY || 'limpio')`); terminal('prueba', [process.execPath, js]);
  for (let i = 0; i < 40 && !fs.existsSync(marca); i++) await new Promise((r) => setTimeout(r, 500)); assert.equal(fs.readFileSync(marca, 'utf8'), 'limpio'); console.log('  ventana de inicio de sesión → abre');
}
console.log('TODO BIEN'); process.exit(0);
