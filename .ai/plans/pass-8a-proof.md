<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Pass 8a proof

The local gate passes for the installed package set. The latest Start/build group is not installed. See [the pass record](pass-8a.md).

Before screenshots and ARIA snapshots: `/tmp/browser/p8a/before/`. Public magazine, search, kinds and patterns were opened. `/admin` redirected to `/sign-in` as an unauthenticated visitor.

## Deliberate breaks

All three ran against the real repository, failed with registered `deps/pinned-owner` XML and its correction, and were restored. BeBop then reported no findings.

- Query version changed to `^5.108.9`: package.json finding.
- Query owner folder temporarily renamed: missing owner plus outside import findings.
- Router imported Query directly: both `boundary/library-owner` and `deps/pinned-owner` findings.

Persistent tests: 13 dependency tests; the expanded existing boundary suite passed. The full suite initially exposed three scaffold fixture failures: those fixtures inherited dependency checking without a manifest. Their config now omits the unrelated dependency section; all 24 scaffold tests pass. No check is weakened in the real project.

## Browser evidence

The first captures of `/dev/kinds` and `/dev/patterns` showed only the frame while lazy content was still pending. They are rejected as proof. The rerun waits for the main heading, toggles the rail to prove client readiness, filters kinds to `switch` (one result), and confirms all three pattern sections. Content-bearing captures in `/tmp/browser/p8a/verified/` were opened and inspected.

The public search journey waits for hydration, submits `bakery`, checks the new search URL and stored post, opens the post, then follows Food to the category archive. It passed. The post capture was inspected. Home and search captures before/after matched pixel-for-pixel; the initial incomplete library captures are not a valid comparison.

Admin entry in the main preview redirects to sign-in. A separate memory-only app on port 8098 completed account creation -> admin frame -> icon-only rail -> Settings. Its content-bearing Settings capture was inspected; it is not real Supabase evidence. React Aria hydration warnings caused by screenshot focus attributes appear in the dev-server log; they are not suppressed.

## Generated output

`bun run tokens:build` wrote 10 files. All generated styles and ColdLight output match HEAD byte-for-byte (no diff). `bun run gen` refreshed only the file tree.

## Passing local gate

```text
$ bun run check
Checked 506 files in 172ms. No fixes applied.
$ bun run lint:ci
Checked 506 files in 143ms. No fixes applied.
$ bun run typecheck
$ tsgo --noEmit
exit 0
$ bun run test -- --maxWorkers=2
Test Files 44 passed (44)
Tests 1033 passed | 13 skipped (1046)
$ bun run bebop
BeBop: no findings.
$ bun run build
✓ built in 355ms
[nitro] ✔ You can preview this build using npx vite preview
exit 0
```

This output covers the currently installed, partly updated package set, not latest Start. No published build is claimed.

## Self-hosted build

An inspected source copy installed 464 packages from the frozen lockfile, with no project environment file. Its full gate attempt failed in four Git-dependent scaffold tests when borrowing this repository's Git directory; this is not counted as a clean-clone pass. No application or dependency test failed there.

The separate self-hosted build ran with Lovable sandbox variables unset and no borrowed Git variables:

```text
$ bun run build:server
$ NITRO_PRESET=node-server vite build
✓ built in 445ms
ℹ Generated .output/nitro.json
[nitro] ✔ You can preview this build using npx vite preview
exit 0
```

This proves a Node output with the currently installed Start group; the server was not started. The copied environment file (publishable project settings) was removed before installation. No private credentials were copied to the test setup.

## Other limits

No published deployment, GitHub Actions run, real PostgreSQL-driver rerun or real Supabase write. The authenticated admin check used only memory providers. AI and Remotion are installed but unused, not functionally exercised. Remotion licensing eligibility must be checked before commercial use; [official license FAQ](https://www.remotion.dev/docs/license/faq) includes exceptions for individuals, small teams, nonprofits and evaluation.

The initial outgoing-search post screenshots were rejected; the final post capture waits for a level-one post heading and for the search form to disappear, and was inspected.

The pattern selector was exercised: every style -> glass alone, then patterns -> kinds; the status reads `21 kinds in 1 style`, flat is absent and glass-kind examples are visible. The capture was inspected. The independent review returned clean with zero findings.

## Real local clone

`git clone --no-hardlinks /dev-server /tmp/p8a/clone` created independent Git history. Current authored source was overlaid without repository metadata or environment files, dependencies installed with the frozen lockfile, and generation confirmed zero drift. No borrowed Git variables were used.

```text
$ bun install --frozen-lockfile
464 packages installed
$ bun run check
No fixes applied.
$ bun run lint:ci
No fixes applied.
$ bun run typecheck
exit 0
$ bun run test -- --maxWorkers=2
Test Files 44 passed (44)
Tests 1033 passed | 13 skipped (1046)
$ bun run bebop
BeBop: no findings.
$ bun run build
✓ built in 363ms
[nitro] ✔ You can preview this build using npx vite preview
exit 0
```

This replaces the unsuccessful history-less copy as the clean-copy proof. It is a local clone with current changes overlaid, not a GitHub-hosted checkout or Actions run. Versions remain partly updated because the internal TanStack approval is still pending.
