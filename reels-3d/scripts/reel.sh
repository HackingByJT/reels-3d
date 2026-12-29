#!/usr/bin/env bash
# Entrada única: bash scripts/reel.sh <orden> ...   (sin argumentos muestra la ayuda). En Windows sin bash: python scripts\reel.py <orden> ...
command -v python3 >/dev/null || { echo "  ✘ falta Python 3.9+"; exit 1; }
export PYTHONDONTWRITEBYTECODE=1; exec python3 "$(cd "$(dirname "$0")" && pwd)/reel.py" "$@"
