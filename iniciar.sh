#!/usr/bin/env bash
# Abre la web de reels-3d en Mac o Linux
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Falta Node.js 20 o más nuevo: https://nodejs.org"; exit 1; }
exec node web/servidor.mjs
