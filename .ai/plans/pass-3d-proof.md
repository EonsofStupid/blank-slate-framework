<!-- kind: plan | parent: pass-3d.md | owner: project | status: record -->

# Pass 3d: proof

What was run for [Pass 3d](pass-3d.md), with the relevant output as printed.

## Clean clone: its own history, Lovable's global tools hidden

The source was the committed repository at `d69c4f9`. The temporary clone was `/tmp/pass-3d-clean-clone`; `/node_modules` was hidden for the whole run and restored afterwards. Every command ran under `set -e`, and the task exited 0.

```text
$ git clone --no-hardlinks --local /dev-server /tmp/pass-3d-clean-clone
Cloning into '/tmp/pass-3d-clean-clone'...
done.
revision: d69c4f9faf616874b2ebf001045ec8348eb465bb
history: d69c4f9 Made GitHub check Ubuntu-only
platform: Linux 6.12.119 x86_64
node: v24.24.0
bun: 1.4.5
git: git version 2.56.1
Lovable global node_modules: hidden

$ bun install --frozen-lockfile
+ @typescript/native-preview@7.0.0-dev.20260707.2
448 packages installed [867.00ms]

$ readlink -f node_modules/.bin/tsgo
/tmp/pass-3d-clean-clone/node_modules/@typescript/native-preview/bin/tsgo
$ node_modules/.bin/tsgo --version
Version 7.0.0-dev.20260707.2

$ bun run check
$ biome check --write .
Checked 263 files in 137ms. No fixes applied.
$ bun run lint:ci
$ biome ci .
Checked 263 files in 137ms. No fixes applied.
$ bun run typecheck
$ tsgo --noEmit
$ bun run test
 Test Files  24 passed (24)
      Tests  494 passed (494)
   Duration  35.33s (transform 1.25s, setup 2.41s, import 6.25s, tests 76.12s, environment 3.54s)
$ bun run bebop
$ bun devtools/bebop/cli.ts
BeBop: no findings.
$ bun run build
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
$ git status --porcelain
git status --porcelain lines: 0
CLEAN CLONE PASS
```

## GitHub: delivery and trigger yes, project execution no

Read-only API responses from the existing GitHub connection, checked again after the clean clone started:

```text
GET contents/.github/workflows/gate.yml
HTTP 200
path: .github/workflows/gate.yml
branch: main

GET actions/runs/50527151982
HTTP 200
name: gate
event: push
status: completed
conclusion: failure
head_sha: 70eb27a97d91e1861507a98fdd9f73d92693855a
run_attempt: 1

GET actions/runs/50527151982/jobs
HTTP 200
id: 155905242419
labels: [ubuntu-latest]
steps: []
runner_id: 0
runner_name: ""

GET check-runs/155905242419/annotations
HTTP 200
annotation_level: failure
message: The job was not started because recent account payments have failed or your spending limit needs to be increased. Please check the 'Billing & plans' section in your settings
```

No rerun, repository write, billing change or empty trigger commit was attempted.

## GitHub: re-checked after the owner said the project is not public

Read-only API responses from the same connection, taken at 19:38 UTC on 2026-12-19.

```text
GET repos/EonsofStupid/blank-slate-framework
HTTP 200
private: false

GET repos/EonsofStupid/blank-slate-framework/actions/runs?per_page=5
HTTP 200
total_count: 3
run 3  id=50528801045  sha=54126b6  event=push  status=completed  conclusion=failure  attempt=1
run 2  id=50528190447  sha=d69c4f9  event=push  status=completed  conclusion=failure  attempt=1
run 1  id=50527151982  sha=70eb27a  event=push  status=completed  conclusion=failure  attempt=1

GET actions/runs/50528801045/jobs
HTTP 200
id: 155910390603
labels: [ubuntu-latest]
steps: []
runner_id: 0
runner_name: ""

GET check-runs/155910390603/annotations
HTTP 200
annotation_level: failure
message: The job was not started because recent account payments have failed or your spending limit needs to be increased. Please check the 'Billing & plans' section in your settings
```

The synced repository is public, so standard GitHub-hosted runner minutes are free for it and the block is not a minutes quota. Every run the repository has follows the same shape: no steps, no runner, the same annotation. The Lovable project being unpublished is a separate setting and does not bear on Actions billing.

## This project: gate and build before the record edits

The final post-record run is also shown in the closing report.

```text
$ bun run check
$ biome check --write .
Checked 263 files in 98ms. No fixes applied.
$ bun run lint:ci
$ biome ci .
Checked 263 files in 71ms. No fixes applied.
$ bun run typecheck
$ tsgo --noEmit
$ bun run test
 Test Files  24 passed (24)
      Tests  494 passed (494)
   Duration  30.62s (transform 1.52s, setup 2.18s, import 5.63s, tests 66.70s, environment 2.75s)
$ bun run bebop
$ bun devtools/bebop/cli.ts
BeBop: no findings.
$ bun run build
[nitro] ✔ You can preview this build using npx vite preview
[nitro] ✔ You can deploy this build using npx nitro deploy --prebuilt
```
