#!/usr/bin/env bash
# Fills a migrated database with the demo content in deploy/postgres/seeds/demo.sql.
#
#   DATABASE_URL=postgres://user:password@host:5432/name deploy/postgres/seed.sh
#
# Safe to run again: rows that are already there are left as they are.
set -euo pipefail

: "${DATABASE_URL:?Set DATABASE_URL, for example postgres://user:password@localhost:5432/name}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PGOPTIONS="--client-min-messages=warning" psql "$DATABASE_URL" --no-psqlrc --quiet \
  --set ON_ERROR_STOP=1 --single-transaction --file "$here/seeds/demo.sql"
echo "seed: demo content is in place."
