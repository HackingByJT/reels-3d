#!/usr/bin/env bash
# Entrada única: bash scripts/reel.sh <orden> ...   (sin argumentos muestra la ayuda)
S="$(cd "$(dirname "$0")" && pwd)"; export REELS_HOME="${REELS_HOME:-$HOME/.reels-3d}"
[ "${1:-}" = preparar ] || [ -f "$REELS_HOME/listo" ] || { echo "Primera vez: instalando (2 a 5 min)..."; bash "$S/preparar.sh" || exit 1; }
[ "${1:-}" = preparar ] && exec bash "$S/preparar.sh"
export PYTHONPATH="$REELS_HOME/py" PATH="$PATH:$REELS_HOME" PYTHONDONTWRITEBYTECODE=1; exec python3 "$S/reel.py" "$@"
