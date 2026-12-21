<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 6a: the magazine

Built on 2026-12-20 from the owner's brief, which was the approved plan: rough first, then tighten; pre-release, so delete and rewrite freely; decide as a senior developer would and record it. Outputs: [the proof](pass-6a-proof.md) and [review corrections](pass-6a-review.md). What is rough or unproven: [the magazine parking lot](../parking-lot-magazine.md).

## What was built

| #   | Asked    | Built                                                                                                                                                                                                                                              |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Data     | The five old Supabase tables dropped; fourteen `cl_` tables in one SQL text for plain Postgres and Supabase; `dbAdapter` as a table contract with `memory`, `postgres` and `supabase` providers under one suite; `cl_records` gone.                |
| 2   | Admin    | `/admin` in the frame, for accounts with an editing role only: overview, posts and pages with custom fields, categories, tags, menus, layouts, settings. `/sign-in`, where the first account becomes the site's admin.                             |
| 3   | The site | Front page, post, page, category, tag, author, search and not-found, each drawn from its `cl_layouts` row, each section in its own section style.                                                                                                  |
| 4   | Demo     | `deploy/postgres/seeds/demo.sql`: settings, two content types, five custom fields, three authors, five categories, six tags, twelve posts, two pages, two menus, eight layouts. Loaded into Supabase and, by `seed.sh`, into a real PostgreSQL 17. |

## Decisions

[0028](../decisions/0028-content-model-and-table-contract.md), [0029](../decisions/0029-auth-adapter-and-site-owner.md), [0030](../decisions/0030-magazine-domain.md). Spec: [the content model](../specs/content-model.md).

## Kept out of, as the brief said

`tokens/`, `devtools/`, `src/lib/coldlight/components`, `src/lib/coldlight/primitives`, `src/adapters/motion`, package versions. No package was added, removed or changed. Touched beside them: `src/adapters/aria/` exports the multi-line input, and two patterns were added.

## What differs from the brief

- The admin needed sign-in, which the brief did not name. It became an adapter ([0029](../decisions/0029-auth-adapter-and-site-owner.md)).
- Three kinds that do not exist were needed (several lines of text, a hidden password, a yes/no switch). The closest kind was used each time; item 53.
- The showcase moved from `/` to `/dev/showcase`.

## Tests whose expected values changed

- `health.test.ts`: "memory by default" now clears `SUPABASE_URL` and `DATABASE_URL`, because the default follows the host.
- `dev-frame.test.tsx`: the navigation starts with "The site" and "Showcase" at `/dev/showcase`.
- `self-hosted.test.ts`: the tables it expects are the fourteen content tables, and it reads `AUTH_PROVIDER` in the example environment file.
- `db.contract.ts`, `postgres.test.ts` and the fixture service were rewritten for the table contract.

## Protocol

"One pattern per pass" was set aside by the brief, as in Pass 5a. Each new rule was broken on purpose; the list is in the proof.
