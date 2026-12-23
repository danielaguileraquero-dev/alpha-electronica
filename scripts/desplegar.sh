#!/usr/bin/env bash
# Publica la última versión de main en el servidor:
# descarga los cambios, instala las dependencias, compila y reinicia la web.
# Uso (en el servidor, dentro de la carpeta del proyecto): bash scripts/desplegar.sh
set -euo pipefail

cd "$(dirname "$0")/.."

git pull --ff-only
npm ci
npm run build
pm2 restart alpha-electronica --update-env
pm2 save

echo "Web actualizada: $(git log -1 --format='%h %s')"
