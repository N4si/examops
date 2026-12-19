#!/usr/bin/env bash
# Vercel build command (vercel.json → "bash scripts/vercel-build.sh").
#
# When `prisma migrate deploy` runs:
# - production: always (DATABASE_URL is required). Unchanged.
# - preview: only when DATABASE_URL is set, PRODUCTION_DB_HOST is set, and
#   DATABASE_URL does NOT contain PRODUCTION_DB_HOST, so a pull request can
#   migrate the preview database branch but never the production one. If
#   PRODUCTION_DB_HOST is missing we cannot prove the target isn't
#   production, so we skip (fail closed).
# - anything else (development, unset): never.
#
# PRODUCTION_DB_HOST: the production Neon endpoint ID (ep-…), which appears in
# both its direct and pooled hosts. Set in Vercel for the Preview environment;
# kept out of this public repo.
#
# VERCEL_BUILD_DRY_RUN=1 prints the decision and exits without running
# anything (used by src/lib/vercel-build.test.ts). Never prints DATABASE_URL.
set -euo pipefail

echo "vercel-build: VERCEL_ENV=${VERCEL_ENV:-<unset>}"

decide_migrate() {
  local env="${VERCEL_ENV:-}"
  local url="${DATABASE_URL:-}"
  local prod_host="${PRODUCTION_DB_HOST:-}"

  case "$env" in
    production)
      if [[ -z "$url" ]]; then
        echo "error:DATABASE_URL is not set for a production build"
      else
        echo "migrate:production build"
      fi
      ;;
    preview)
      if [[ -z "$url" ]]; then
        echo "skip:preview without DATABASE_URL"
      elif [[ -z "$prod_host" ]]; then
        echo "skip:PRODUCTION_DB_HOST is not set, cannot rule out the production database"
      elif [[ "$url" == *"$prod_host"* ]]; then
        echo "skip:DATABASE_URL points at the production database host; refusing to migrate from a preview"
      else
        echo "migrate:preview build on a non-production database"
      fi
      ;;
    *)
      echo "skip:not production or preview"
      ;;
  esac
}

decision="$(decide_migrate)"
action="${decision%%:*}"
reason="${decision#*:}"

if [[ "${VERCEL_BUILD_DRY_RUN:-}" == "1" ]]; then
  echo "vercel-build: dry run: ${action} (${reason})"
  [[ "$action" == "error" ]] && exit 1
  exit 0
fi

if [[ "$action" == "error" ]]; then
  echo "vercel-build: ${reason}" >&2
  exit 1
fi

npx prisma generate

if [[ "$action" == "migrate" ]]; then
  echo "vercel-build: ${reason}, running prisma migrate deploy"
  npx prisma migrate deploy
else
  echo "vercel-build: skipping prisma migrate deploy (${reason})"
fi

npx next build
