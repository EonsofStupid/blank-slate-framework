<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0021: The gate runs anywhere and its workflow never commits (ADR-TOOLING-001)

Date: 2026-12-19
Status: accepted, by the owner's approval of the Pass 3c plan

## Decision

- A gate script names only binaries that a declared dependency provides, or a runtime named in `engines` in `package.json`. The gate is the list in the root rules, plus `bun run build`.
- The type checker is `@typescript/native-preview`, pinned exactly, so `bun run typecheck` runs the same `tsgo` in Lovable and on a clone.
- `engines` names `node` (new enough to run TypeScript files directly) and `bun`.
- `.github/workflows/gate.yml` runs the gate and a build on every push and pull request. It has read-only permissions, keeps no credentials, and never commits, pushes or opens a pull request. If the gate or the build rewrites a tracked file, the run fails.
- `.github/` is a top-level folder that holds that workflow and nothing else.

## Why

`tsgo` worked only because Lovable's sandbox installs it globally; a clone failed. A bot that pushes commits can collide with Lovable's own, so the workflow reports and a person or Lovable fixes.

## Limits

- `engines` is advisory: bun and npm install on a wrong version without refusing. The workflow installs pinned versions; the test below is what gives the field a meaning.
- `tsgo` is a preview of the TypeScript 7 compiler. `typescript` stays installed for editors and for tools that read it.
- `git` is assumed present: two checks read the last commit, and report "not checked" without it.
- The workflow has not run on GitHub: item 25 in [the parking lot](../parking-lot.md).

## Checks

`src/test/governance/gate-scripts.test.ts`.

## Supersedes

Nothing. Parking-lot item 19 is reworded.
