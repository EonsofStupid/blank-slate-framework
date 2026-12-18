# Proposed decisions

Status: proposed. Drafts only. The AI does not write `.ai/decisions/`. Each becomes a decision when the owner accepts it.

## ADR-BEBOP-001: BeBop reads, it does not detect

The approved plan names this decision as accepted; no file for it exists in the repository yet.

- BeBop reads other tools' machine output (SARIF first), looks rules up in a registry, emits one XML shape, fails the build and logs the event and its outcome.
- Invariants: BeBop contains no detection logic. An unreadable tool is a failure, never a pass. An unregistered finding is reported, never dropped.
- Check: `src/test/devtools/bebop.test.ts`, `src/test/governance/bebop-registry.test.ts`.

## ADR-LAYOUT-001: Lovable-native layout, three added top-level folders

- The web app stays at the project root; no `packages/`, no workspace.
- `.ai/` (governance), `tokens/` (authored tokens) and `devtools/` (extractable tools) are added because no platform convention covers them.
- Supersedes nothing. Extends decision 0001.

## ADR-LAYERS-001: Layer order and feature boundaries

- Import order and the boundary shape in `.ai/specs/architecture.md`.
- Invariants: ColdLight never imports features or routes; a boundary is imported through its entry only.
- Check: Biome rules `boundary/coldlight-upward` and `boundary/feature-entry`. Known gap: parking lot item 6.

## ADR-GOV-001: Governance moves from `docs/` to `.ai/`

- `docs/decisions/` becomes `.ai/decisions/`, `docs/architecture/` and `docs/reference/` fold into `.ai/specs/`, `docs/JOURNAL.md` moves beside the map.
- Not done: `AGENTS.md` names the `docs/` paths, so the move and the `AGENTS.md` change must land together.

## ADR-PLATFORM-001: Hosts and provider catalogs

- Lovable hosting is always supported. Other hosts receive the GitHub package through a connector and a workflow.
- Catalog order: email/SMS, domain/DNS, host, AI. Each is one contract with interchangeable providers.
- Not ready to accept: parking lot items 5, 7, 8 and 9 are open.
