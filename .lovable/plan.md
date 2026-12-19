# Pass 3d: verify the gate beyond the sandbox

No new features and no visitor-facing changes. This pass verifies the existing portable gate, records the evidence, and leaves publishing out of scope.

## What is now established

- Lovable's GitHub sync delivered `.github/workflows/gate.yml`; Lovable's documentation also says its GitHub app can write workflow files.
- The synced repository is `EonsofStupid/blank-slate-framework`; its `package.json` matches this project.
- GitHub created Actions run `50527151982` and job `155905242419`. The job has no executed steps. Its check-run annotation reports failed payments or a spending-limit problem, so this is an account blocker, not a project-code failure.
- The workflow already names Node `24.24.0`, bun `1.4.5`, and `ubuntu-latest`; both pinned runtime releases exist.
- `@typescript/native-preview` declares platform-specific optional packages for Linux, macOS and Windows. Only the selected Ubuntu coverage will be exercised.
- `engines` remains advisory for local bun and npm installs. The exact runtime versions in the workflow and the governance test are the existing enforcement mechanism; this pass does not add another version manager.

## 1. Rehearse a real clean clone on Ubuntu

- Make a temporary local clone of the committed repository, so it has its own ordinary Git history rather than borrowing this repository's Git directory.
- Hide Lovable's globally installed tools as in Pass 3c, install with `bun install --frozen-lockfile`, and run the full gate plus `bun run build`.
- Show the type checker coming from the clone's installed dependency, the test count, the build result, and a clean `git status --porcelain`.
- This proves the Linux/x64 native-binary selection and the checks that read Git history on this machine. It does not prove Windows, macOS, another architecture, or a machine without Git.

## 2. Inspect the real GitHub Actions evidence

- Keep one Ubuntu job; do not add a matrix or a second workflow.
- Use the existing GitHub connection read-only to inspect the workflow, run, job, steps, check-run output and available logs. Do not change repository settings, billing, workflow state or secrets.
- Record precisely what happened: workflow delivered and triggered; no checkout, setup, install, gate or build step ran because GitHub blocked the job for billing.
- Do not add an empty commit or push merely to retrigger it. After the owner resolves the GitHub billing/spending-limit issue, the existing run can be rerun or a later synced commit can trigger it; then inspect every step through the clean-tree check.
- If Actions later executes project steps, capture the setup-node and setup-bun output and each gate/build result. A project failure would be reproduced locally before any fix is proposed.

## 3. Close only the records the evidence supports

- Reword parking-lot 25: workflow-file delivery and trigger creation are verified; a successful end-to-end Actions run remains blocked by GitHub account billing. Cross-OS coverage is explicitly out of scope by the owner's Ubuntu-only choice.
- Add or update a Pass 3d record under `.ai/plans/` with the commands, raw final output lines, external run identifiers, evidence, and a complete "not verified" list. Link it from `.ai/plans/README.md` and add the required ledger row.
- Leave decision 0021 unchanged: accepted decisions are not rewritten. Its stated limits remain true.
- Do not mark publishing, publish-time token generation, the production developer-screen bundle, Windows/macOS native binaries, or Git availability on developer machines as verified.

## Explicit limits and stop condition

- Publishing is excluded.
- No dependency, script, workflow, application, test or governance-rule change is planned. If the clean clone exposes a defect, stop and present a separate fix plan rather than expanding this verification pass.
- GitHub billing is owner-side and cannot be fixed from this project. That one external completion criterion remains blocked until Actions is allowed to start; all independent local verification and accurate records can still finish.

## Technical details

- Temporary clones and tool-hiding mounts live under `/tmp`; no verification artifacts enter the app.
- GitHub access is read-only through the existing gateway-backed connection. No credentials are printed or added to the project.
- Expected project file changes are limited to `.ai/parking-lot.md`, `.ai/plans/README.md`, `.ai/plans/pass-3d.md` (plus a separate proof file only if size limits require it), and `.ai/ledger/2026-12.md`.

## Done when

- The real temporary clone, with its own Git history and Lovable's global tools hidden, passes `check`, `lint:ci`, `typecheck`, `test`, `bebop` and `build`; the outputs are pasted in the report.
- The repository records distinguish delivery and trigger creation from a successful Actions run, and name the billing blocker.
- The local gate and build also pass in this project and are pasted as output.
- The report lists everything still not verified. A green GitHub Actions run is not claimed unless its actual step output shows one.
