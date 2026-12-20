#!/usr/bin/env bash
# Applies every migration in deploy/postgres/migrations/ that has not been applied yet, in
# name order, each in its own transaction. Which ones ran is kept in the table cl_migrations.
#
#   DATABASE_URL=postgres://user:password@host:5432/name deploy/postgres/migrate.sh
#
# Safe to run again: an applied migration is skipped.
set -euo pipefail

: "${DATABASE_URL:?Set DATABASE_URL, for example postgres://user:password@localhost:5432/name}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
migrations="${MIGRATIONS_DIR:-$here/migrations}"

run() { PGOPTIONS="--client-min-messages=warning" psql "$DATABASE_URL" --no-psqlrc --quiet --set ON_ERROR_STOP=1 "$@"; }

run --command "create table if not exists cl_migrations (
  name text primary key,
  applied_at timestamptz not null default now()
)"

applied=0
for file in "$migrations"/*.sql; do
  [ -e "$file" ] || continue
  name="$(basename "$file" .sql)"
  case "$name" in
    *[!a-z0-9_]*) echo "migrate: \"$name\" is not a migration name (a-z, 0-9, _)." >&2; exit 1 ;;
  esac
  done_already="$(run --tuples-only --no-align --command "select 1 from cl_migrations where name = '$name'")"
  if [ "$done_already" = "1" ]; then
    echo "migrate: skip   $name"
    continue
  fi
  run --single-transaction --file "$file" --command "insert into cl_migrations (name) values ('$name')"
  echo "migrate: apply  $name"
  applied=$((applied + 1))
done
echo "migrate: $applied applied."
