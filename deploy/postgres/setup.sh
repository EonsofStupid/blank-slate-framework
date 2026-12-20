#!/usr/bin/env bash
# Creates the database and its role on a fresh Ubuntu Postgres, then runs the migrations.
# Run it on the database server as a user who may become the postgres system user:
#
#   sudo deploy/postgres/setup.sh
#
# Settings (all optional):
#   DB_NAME      database to create            default: site
#   DB_USER      role that owns it             default: site
#   DB_PASSWORD  the role's password           default: a new random one
#   DB_HOST      host the app will connect to  default: localhost
#   DB_PORT      port                          default: 5432
#   PSQL_ADMIN   command that runs psql as a superuser
#                default: sudo -u postgres psql
#
# It prints the DATABASE_URL line for the app's environment file. The password is shown once
# and written nowhere. Safe to run again: an existing role keeps its password unless
# DB_PASSWORD is given, and applied migrations are skipped.
set -euo pipefail

DB_NAME="${DB_NAME:-site}"
DB_USER="${DB_USER:-site}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
PSQL_ADMIN="${PSQL_ADMIN:-sudo -u postgres psql}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

for value in "$DB_NAME" "$DB_USER"; do
  case "$value" in
    "" | *[!a-z0-9_]* | [0-9]*)
      echo "setup: \"$value\" must be lower-case letters, digits and _, not starting with a digit." >&2
      exit 1
      ;;
  esac
done

admin() { $PSQL_ADMIN --no-psqlrc --quiet --set ON_ERROR_STOP=1 "$@"; }

role_exists="$(admin --tuples-only --no-align --command "select 1 from pg_roles where rolname = '$DB_USER'")"
password_set=""
if [ "$role_exists" != "1" ] && [ -z "${DB_PASSWORD:-}" ]; then
  DB_PASSWORD="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
fi
if [ -n "${DB_PASSWORD:-}" ]; then
  case "$DB_PASSWORD" in
    *[!A-Za-z0-9_-]*) echo "setup: DB_PASSWORD may hold letters, digits, _ and - only." >&2; exit 1 ;;
  esac
  if [ "$role_exists" = "1" ]; then
    admin --command "alter role \"$DB_USER\" with login password '$DB_PASSWORD'"
    echo "setup: role $DB_USER exists; password changed."
  else
    admin --command "create role \"$DB_USER\" with login password '$DB_PASSWORD'"
    echo "setup: role $DB_USER created."
  fi
  password_set="yes"
else
  echo "setup: role $DB_USER exists; password left as it is."
fi

db_exists="$(admin --tuples-only --no-align --command "select 1 from pg_database where datname = '$DB_NAME'")"
if [ "$db_exists" = "1" ]; then
  echo "setup: database $DB_NAME exists."
else
  admin --command "create database \"$DB_NAME\" owner \"$DB_USER\""
  echo "setup: database $DB_NAME created."
fi
# The role owns its tables and nobody else may connect.
admin --command "revoke all on database \"$DB_NAME\" from public"
admin --command "grant all on database \"$DB_NAME\" to \"$DB_USER\""

if [ "$password_set" = "yes" ]; then
  DATABASE_URL="postgres://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"
elif [ -z "${DATABASE_URL:-}" ]; then
  echo "setup: set DATABASE_URL (or DB_PASSWORD) so the migrations can connect as $DB_USER." >&2
  exit 1
fi
DATABASE_URL="$DATABASE_URL" "$here/migrate.sh"

if [ "$password_set" = "yes" ]; then
  echo
  echo "Put these lines in the app's environment file (deploy/env.example shows the rest):"
  echo "DB_PROVIDER=postgres"
  echo "DATABASE_URL=$DATABASE_URL"
fi
