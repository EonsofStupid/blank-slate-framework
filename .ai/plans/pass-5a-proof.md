<!-- kind: plan | parent: pass-5a.md | owner: project | status: record -->

# Pass 5a: proof

Outputs for [Pass 5a](pass-5a.md), pasted. Run on 2026-12-20 in Lovable's sandbox: Node 24, bun 1.4, Chromium (Playwright), PostgreSQL 17.12.

## The gate and Lovable's build

```text
$ bun run check
$ biome check --write .
Checked 348 files in 116ms. No fixes applied.
exit 0
$ bun run lint:ci
$ biome ci .
[0m[34mChecked 348 files in 85[0m[0m[2m[34mms[0m[0m[34m.[0m[0m[34m No fixes applied.[0m
exit 0
$ bun run typecheck
$ tsgo --noEmit
exit 0
$ bun run test
 Test Files  33 passed (33)
      Tests  669 passed | 10 skipped (679)
   Start at  03:45:34
   Duration  31.12s (transform 1.76s, setup 3.02s, import 9.40s, tests 94.07s, environment 4.61s)
exit 0
$ bun run bebop
$ bun devtools/bebop/cli.ts
BeBop: no findings.
exit 0
$ bun run build
ℹ Generated dist/client/_headers
ℹ Generated dist/nitro.json
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
exit 0
```

## The Node build, in a clean clone

A fresh `git clone`, `bun install --frozen-lockfile`, Lovable's two sandbox variables unset.

```text
$ VITE_APP_STAGE=staging bun run build:server
$ NITRO_PRESET=node-server vite build
ℹ Generated .output/nitro.json
exit 0
$ PORT=3111 DB_PROVIDER=postgres DATABASE_URL=postgres://site:<password>@127.0.0.1:54329/site bun run start
$ node .output/server/index.mjs
➜ Listening on: http://127.0.0.1:3111/
```

## The running server

```text
--- health (staging build, Postgres up)
{"status":"ok","stage":"staging","version":"0.1.0","database":{"provider":"postgres","reachable":true}}
HTTP 200
/ -> 200 <title>ColdLight</title>
/dev -> 200 <title>Developer screens</title>
/dev/kinds -> 200 <title>Kinds</title>
/dev/hues -> 200 <title>Hue lab</title>
/dev/sections -> 200 <title>Section styles</title>
/nope -> 404
--- health (Postgres stopped)
{"status":"degraded","stage":"staging","version":"0.1.0","database":{"provider":"postgres","reachable":false}}
HTTP 503
--- health (Postgres started again)
{"status":"ok","stage":"staging","version":"0.1.0","database":{"provider":"postgres","reachable":true}}
HTTP 200
--- production build (no stage set), same server and database
{"status":"ok","stage":"production","version":"0.1.0","database":{"provider":"postgres","reachable":true}}
/ -> 200, no link to the developer screens
/dev -> 404   /dev/kinds -> 404   /dev/hues -> 404   /dev/sections -> 404
client files with developer-screen text: 1 (referenced by a page: 0)
```

## Postgres setup, run twice

```text
--- setup.sh, first run
setup: role site created.
setup: database site created.
migrate: apply  0001_cl_records
migrate: 1 applied.
DB_PROVIDER=postgres
DATABASE_URL=postgres://site:<password>@127.0.0.1:54329/site
--- setup.sh, second run
setup: role site exists; password changed.
setup: database site exists.
migrate: skip   0001_cl_records
migrate: 0 applied.
--- tables
cl_migrations
cl_records
```

The contract through the real driver: `TEST_DATABASE_URL=... vitest run src/test/adapters` gave 47 passed, 0 skipped; afterwards the server held 0 test schemas.

## The browser run

The same script against the Node server (staging build) and the preview; both ended `PROOF PASS`. From the Node server:

```text
1 retro card radius, line, heading font: 0px, 3px, ui-monospace
1 glass card radius, line, heading font: 24px, 1px, ui-sans-serif
1 flat card radius, line, heading font: 6px, 1px, ui-serif
2 link underline colour: oklch(0.66 0.1141 210) width 2px
3 at /dev without reload: True
4 navigation: ['Showcase', 'Overview', 'Hue lab', 'Kinds', 'Section styles']
5 current link background: oklch(0.94 0.016 250) other: rgba(0, 0, 0, 0)
6 rows: 14 ['button', 'card', 'color-wheel', 'frame']
7 filter 'text': ['text-block', 'text-field'] | 2 of 14 rows
8 sorted by Parts, descending: [5, 5, 5, 3, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1]
9 frame header border: 1px solid | table header bg: oklch(0.94 0.016 250) | cell rule: 1px
10 panel hidden on Kinds stays hidden on Hue lab; mains on page: 1
11 panel: Hue lab | Preview the ramp and accent a hue would produce, and propose it for the chroma scale. | Stage: staging
12 back at / | page errors: []
```

Screenshots of the home page, `/dev` and `/dev/kinds` were opened and looked at: each showed its content, styled. Headless Chromium logs a hydration warning for `caret-color` on text fields; it adds that style itself and it is not a page error.

## Shell scripts

`bash -n` and `shellcheck 0.11.0` on `deploy/install.sh`, `deploy/postgres/setup.sh` and `deploy/postgres/migrate.sh`: no findings.
