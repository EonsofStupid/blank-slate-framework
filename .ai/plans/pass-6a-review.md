<!-- kind: plan | parent: pass-6a.md | owner: project | status: record -->

# Pass 6a: review corrections

Continuation of the approved magazine brief, not a new feature pass. The review returned two medium findings; both reproduced before the fixes.

## Corrections

- Concurrent first-admin claims: a singleton `cl_owner` reservation is inserted before the role. A conflicting account loses; only the reserved owner can retry an interrupted role write. Existing role holders remain owners. Migration `0003_site_owner.sql` runs on plain Postgres and Supabase; Supabase grants the reservation to the server only.
- Older published posts: detail queries by slug, category/tag queries by linked entry IDs, author queries by author ID, and search results build their own post views. They no longer filter the home page's newest 200 posts. Home and related lists remain bounded; paging remains out of scope.

## Proof

Before the fixes: six regression assertions failed, including two successful admin claims and older entries missing from detail, category, tag, author and search.

After the fixes: concurrent claims pass on memory, Postgres via PGlite and the Supabase Data API stand-in. Recovery and pre-existing role tests pass. A fixture with 201 newer entries proves the older demo post reaches its rendered headline, byline and archive links.

The live Supabase ownership migration succeeded. Catalog checks: RLS enabled, visitor read false, authenticated insert false, server insert true. The new ownership warning is gone; existing security item 61 and performance item 60 remain.

Preview browser: six checks passed — category-to-post navigation, author archive, tag archive, search action and address, first-account screen, no page errors. The post screenshot was inspected and contains the headline, text, byline, custom fields and related posts.

## Not verified

- Concurrent claims through real Supabase Auth accounts: item 48.
- Live Supabase role writes: item 49; no real account created for this check.
- This correction through the real PostgreSQL driver: item 64; the gate skips it without TEST_DATABASE_URL; PGlite exercises the SQL.
- Published build, Node server build and GitHub workflow with these changes: item 62.

No decisions, root rules, package versions, kinds or protected in-flight folders changed.

## Gate and build output

```text
$ bun run check
Checked 412 files in 149ms. Fixed 4 files.
$ bun run gen
1 file(s) updated.
$ bun run lint:ci
Checked 412 files in 106ms. No fixes applied.
$ bun run typecheck
$ tsgo --noEmit
$ bun run test --maxWorkers=2
Test Files  37 passed (37)
Tests  834 passed | 13 skipped (847)
$ bun run bebop
BeBop: no findings.
$ bun run build
✓ built in 2.07s
✓ built in 520ms
✓ built in 401ms
```

The combined gate and build exited 0. The thirteen skipped tests require a real PostgreSQL server; they are not counted as passes. The browser's six checks exited 0. The first browser attempt used `%20` instead of the router's `+` encoding for a space; the check was corrected from the actual address and rerun.
