#!/usr/bin/env bash
# Instala lo necesario una sola vez en ~/.reels-3d (no toca el sistema salvo ffmpeg si falta).
set -u
SKILL="$(cd "$(dirname "$0")/.." && pwd)"; export REELS_HOME="${REELS_HOME:-$HOME/.reels-3d}"; mkdir -p "$REELS_HOME" 2>/dev/null; cd "$REELS_HOME" 2>/dev/null && touch .prueba 2>/dev/null && rm -f .prueba || { echo "  ✘ no hay permiso para escribir en $REELS_HOME (en Codex: writable_roots; ver INSTALAR.md)"; exit 1; }
export npm_config_fetch_retries=1 npm_config_fetch_retry_mintimeout=1000 npm_config_fetch_retry_maxtimeout=5000 npm_config_fetch_timeout=30000 PIP_RETRIES=1 PIP_DEFAULT_TIMEOUT=20  # sin internet: fallar pronto y decirlo
ok(){ echo "  ✔ $*"; }; mal(){ echo "  ✘ $*"; FALLA=1; }; FALLA=0
echo "Preparando reels-3d en $REELS_HOME"
command -v node >/dev/null || { mal "falta Node.js 18+ (https://nodejs.org)"; exit 1; }
command -v python3 >/dev/null || { mal "falta Python 3.9+"; exit 1; }

[ -f package.json ] || echo '{"private":true,"name":"reels-3d-local"}' > package.json
( [ -f node_modules/three/build/three.module.js ] || npm i --loglevel=error --no-audit --no-fund three@0.188.0 ) > npm.log 2>&1 & P1=$!
( PYTHONPATH="$REELS_HOME/py" python3 -c "import numpy,edge_tts,piper" 2>/dev/null || python3 -m pip install -q --disable-pip-version-check --upgrade --target "$REELS_HOME/py" numpy "edge-tts==7.4.3" "piper-tts==1.9.3" ) > pip.log 2>&1 & P2=$!
wait $P1 && ok "motor 3D (three.js)" || mal "no se pudo instalar three.js: $(tail -2 npm.log)"
wait $P2 && ok "voces (edge-tts, piper)" || mal "no se pudo instalar Python: $(tail -2 pip.log)"

if ! command -v ffmpeg >/dev/null && [ ! -x ffmpeg ]; then
  { command -v apt-get >/dev/null && (apt-get install -y -q ffmpeg || sudo -n apt-get install -y -q ffmpeg); } >/dev/null 2>&1 ||
  { python3 -m pip install -q --target "$REELS_HOME/py" imageio-ffmpeg >/dev/null 2>&1 && ln -sf "$(PYTHONPATH=$REELS_HOME/py python3 -c 'import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())')" ffmpeg; }
fi
{ command -v ffmpeg >/dev/null || [ -x ffmpeg ]; } && ok "ffmpeg" || mal "falta ffmpeg"

if ! node "$SKILL/scripts/navegador.mjs" >nav.log 2>&1; then
  npm i --silent --no-audit --no-fund playwright-core >/dev/null 2>&1
  node "$SKILL/scripts/navegador.mjs" >nav.log 2>&1 || node node_modules/playwright-core/cli.js install chromium >/dev/null 2>&1
  node "$SKILL/scripts/navegador.mjs" >nav.log 2>&1 || npm i --silent --no-audit --no-fund @sparticuz/chromium >/dev/null 2>&1
fi
node "$SKILL/scripts/navegador.mjs" >nav.log 2>&1 && ok "navegador ($(tail -1 nav.log))" || mal "no hay Chromium utilizable: $(tail -2 nav.log)"

[ $FALLA = 0 ] && PYTHONPATH="$REELS_HOME/py" python3 "$SKILL/scripts/voz.py" --probar
[ $FALLA = 0 ] && { date > listo; echo "Listo."; } || { echo "Faltan cosas; mira arriba y referencias/problemas.md (lo más común: no hay acceso a internet)"; exit 1; }
