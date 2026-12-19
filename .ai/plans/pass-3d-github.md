<!-- kind: plan | parent: pass-3d-proof.md | owner: project | status: record -->

# Pass 3d: GitHub proof

What GitHub reported for [Pass 3d](pass-3d.md), split from [the proof](pass-3d-proof.md) when it passed its size cap. Nothing was trimmed.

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

## GitHub: run 4 passed

Read-only API responses and the job log, taken at 19:48 UTC on 2026-12-19. Page: https://github.com/EonsofStupid/blank-slate-framework/actions/runs/50531039388

```text
GET actions/runs?per_page=10
run 4  id=50531039388  sha=cadd212  event=push  conclusion=success  19:40:02Z to 19:41:19Z
run 3  id=50528801045  sha=54126b6  event=push  conclusion=failure
run 2  id=50528190447  sha=d69c4f9  event=push  conclusion=failure
run 1  id=50527151982  sha=70eb27a  event=push  conclusion=failure

GET actions/runs/50531039388/jobs
id: 155917388893  labels: [ubuntu-latest]  runner_name: GitHub Actions 1000059584
steps, all success: Set up job, checkout@v4, setup-node@v4, setup-bun@v2,
  bun install --frozen-lockfile, check, lint:ci, typecheck, test, bebop, build,
  Nothing was rewritten, three post steps, Complete job

GET actions/jobs/155917388893/logs
Image: ubuntu-26.04
GITHUB_TOKEN Permissions: Contents: read, Metadata: read
Found in cache @ /opt/hostedtoolcache/node/24.24.0/x64
Downloading a new version of Bun: .../bun-v1.4.5/bun-linux-x64.zip
448 packages installed [1.58s]
Checked 266 files in 270ms. No fixes applied.
Checked 266 files in 220ms. No fixes applied.
$ tsgo --noEmit
 Test Files  24 passed (24)
      Tests  494 passed (494)
BeBop: no findings.
[success] [nitro] You can deploy this build using `npx nitro deploy --prebuilt`
Run if [ -n "$(git status --porcelain)" ]; then   (no output, step success)
##[warning]Node.js 20 is deprecated. The following actions target Node.js 20 but are being forced to run on Node.js 24: actions/checkout@v4, actions/setup-node@v4.
```

No rerun was requested and no setting was changed from here: run 4 was created by the push of `cadd212`.
