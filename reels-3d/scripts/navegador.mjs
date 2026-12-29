// Encuentra un Chromium que funcione y lo abre con WebGL por software o por GPU.
import { createRequire } from 'node:module'; import { existsSync } from 'node:fs'; import { execSync } from 'node:child_process'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const HOGAR = process.env.REELS_HOME || path.join(os.homedir(), '.reels-3d');
const AISLAR = process.platform !== 'linux';  // en Windows y Mac el navegador conserva su aislamiento; en contenedores Linux no se puede
const FLAGS = [...(AISLAR ? [] : ['--no-sandbox']), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--hide-scrollbars', '--mute-audio', ...(process.platform === 'linux' ? ['--use-gl=angle', '--use-angle=swiftshader'] : [])];
function pw() {
  const raices = [path.join(HOGAR, 'x.js'), import.meta.url]; try { raices.push(path.join(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), 'x.js')); } catch {}
  for (const n of ['playwright', 'playwright-core']) for (const r of raices) { try { return createRequire(r)(n); } catch {} }
  throw new Error('No está playwright');
}
export async function abrir() {
  const { chromium } = pw(), fallas = []; const cand = [process.env.CHROMIUM_PATH, undefined, '/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
  for (const c of cand) { if (c === '' || (c && !existsSync(c))) continue; try { return await chromium.launch({ executablePath: c, args: FLAGS, chromiumSandbox: AISLAR }); } catch (e) { fallas.push(String(e.message).split('\n')[0]); } }
  try { const s = (await import(pathToFileURL(createRequire(path.join(HOGAR, 'x.js')).resolve('@sparticuz/chromium')))).default; return await chromium.launch({ executablePath: await s.executablePath(), args: [...s.args, ...FLAGS], headless: true }); } catch (e) { fallas.push(String(e.message).split('\n')[0]); }
  throw new Error('Ningún Chromium abrió:\n' + fallas.join('\n'));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { const b = await abrir(), p = await b.newPage(); const r = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2')); const v = b.version(); await b.close(); if (!r) throw new Error('Chromium abre pero sin WebGL2'); console.log('Chromium ' + v); } catch (e) { console.error(e.message); process.exit(1); }
}
