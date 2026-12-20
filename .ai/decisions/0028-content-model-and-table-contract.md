<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0028: The content model, a table contract for dbAdapter and a Supabase provider (ADR-ADAPTER-004)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20 ("build this now")

## Decision

- The site's data is fourteen `cl_` tables: content types, field groups, fields, authors, media, entries, taxonomies, terms, entry terms, menus, menu items, layouts, settings, user roles. No table lists sites ([0020](0020-site-isolation.md)). The old Supabase tables (`sites`, `site_pages`, `site_sections`, `templates`, `user_roles`) were empty and are dropped.
- Custom field values are one JSON object on the entry, checked against the entry type's field definitions before it is stored. There is no key/value meta table.
- A page type's layout is one row whose `sections` column is a JSON list, checked by `LayoutSections`.
- One SQL text builds both databases. `deploy/postgres/migrations/0002_cms.sql` is plain Postgres; `deploy/supabase/access.sql` adds only what Supabase needs (grants and row rules). The Supabase migration is those two files, word for word.
- `dbAdapter` becomes a table contract: `select`, `insert`, `update`, `remove`, `ping`, `withAccess`. `src/adapters/db/schema.ts` describes every table; providers refuse a table, column or value it does not have. A new row names every column, so no provider depends on a database default.
- Providers: `memory`, `postgres`, and new `supabase`, which calls the Data API with plain `fetch` and loads no SDK. `withAccess` chooses visitor, signed-in user or server; only Supabase tells them apart.
- Left unset, `DB_PROVIDER` follows the host: Supabase when `SUPABASE_URL` is set, Postgres when `DATABASE_URL` is, else memory.

## Why

Typed tables give real constraints and indexes, which the one-table placeholder could not. A table-level contract is the largest surface three very different stores can all honour without leaking SQL or a vendor query builder.

## What it costs

- No joins, counts or transactions in the contract: the service joins in code and saves an entry and its topics in separate steps.
- The Supabase provider is proven against a stand-in Data API and, read-only, against the real one.

## Checks

`src/test/adapters/` (one suite, three providers; the schema matches a database built from the migrations), `src/test/governance/self-hosted.test.ts` ("one schema for every database").

## Supersedes

In [0025](0025-postgres-provider.md): the one table `cl_records` and the five-operation record contract. Parking-lot item 46.
