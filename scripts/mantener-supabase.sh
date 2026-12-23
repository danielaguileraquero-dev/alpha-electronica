#!/usr/bin/env bash
# El plan gratuito de Supabase pausa el proyecto tras una semana sin actividad.
# Este script hace una consulta mínima a la base de datos para que no ocurra
# (por ejemplo, en vacaciones). Lo ejecuta una tarea programada del servidor:
#   0 9 */3 * * bash /home/ubuntu/alpha-electronica/scripts/mantener-supabase.sh
set -euo pipefail

cd "$(dirname "$0")/.."

set -a
# shellcheck disable=SC1091
source .env.production
set +a

curl -fsS -o /dev/null \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/talleres?select=id&limit=1" \
  -H "apikey: ${SUPABASE_SECRET_KEY}"
