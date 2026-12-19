#!/usr/bin/env bash
# Vercel build command (vercel.json → "bash scripts/vercel-build.sh").
#
# Migrations run only for production deploys. Preview and development builds
# never touch a database, so they succeed with no DATABASE_URL and can never
# migrate the production database from a pull request.
set -euo pipefail

echo "vercel-build: VERCEL_ENV=${VERCEL_ENV:-<unset>}"

npx prisma generate

if [[ "${VERCEL_ENV:-}" == "production" ]]; then
  if [[ -z "${DATABASE_URL:-}" ]]; then
    echo "vercel-build: DATABASE_URL is not set for a production build" >&2
    exit 1
  fi
  echo "vercel-build: production build, running prisma migrate deploy"
  npx prisma migrate deploy
else
  echo "vercel-build: not production, skipping prisma migrate deploy"
fi

npx next build
