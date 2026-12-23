<!-- kind: decision | parent: ../MAP.md | owner: owner | status: accepted -->

# Decisions

Accepted decisions, one numbered file each. A decision is never edited to mean something else; a new one names what it supersedes. Each is accepted only when the ledger has its line.

The AI writes a decision only when an approved plan lists it. Otherwise it drafts in `.ai/plans/` and stops.

- [0001: Blank start, no shadcn/ui](0001-blank-start.md)
- [0002: What was kept from the platform scaffold](0002-scaffold-stripped.md)
- [0003: ArkType for validation, Biome for lint and format](0003-arktype-and-biome.md)
- [0004: BeBop reads, it does not detect](0004-bebop-reads-not-detects.md)
- [0005: Lovable-native layout](0005-lovable-native-layout.md)
- [0006: Governance lives in `.ai/`](0006-governance-in-ai.md)
- [0007: Domains replace features](0007-domain-layout.md)
- [0008: Knowledge base](0008-knowledge-base.md)
- [0009: One base file per kind; generated plumbing](0009-contracts-and-generation.md)
- [0010: `docs/` returns only as generated redirect stubs](0010-redirect-stubs.md)
- [0011: RenderForge and the token pipeline](0011-renderforge-token-pipeline.md)
- [0012: BeBop is the sensor layer](0012-bebop-sensor-layer.md)
- [0013: Borrowed libraries have one owning folder](0013-library-adapters.md)
- [0014: Platform-generated Supabase files](0014-platform-generated-supabase.md)
- [0015: No authored CSS](0015-no-authored-css.md)
- [0016: Color is a derived scale with one copy of its maths](0016-chroma-scale.md)
- [0017: Recipes generate the component stylesheet](0017-recipes-generate-component-rules.md)
- [0018: React Aria has one owning folder](0018-react-aria-adapter.md)
- [0019: Developer screens run in development only](0019-development-only-screens.md)
- [0020: A deployed site stands alone](0020-site-isolation.md)
- [0021: The gate runs anywhere and its workflow never commits](0021-portable-gate.md)
- [0022: A section style is a generated block of re-pointed tokens](0022-section-styles.md)
- [0023: One stage setting: development, staging, production](0023-stages.md)
- [0024: The home page is a showcase template; the frame is a kind](0024-showcase-frame-and-kinds.md)
- [0025: A Postgres provider for dbAdapter; every table is prefixed `cl_`](0025-postgres-provider.md)
- [0026: A Node build beside Lovable's, and a `deploy/` folder](0026-self-hosted-node-server.md)
- [0027: The table and state adapters are written](0027-table-and-state-adapters.md)
- [0028: The content model, a table contract for dbAdapter and a Supabase provider](0028-content-model-and-table-contract.md)
- [0029: authAdapter, a cookie session, and the first account owns the site](0029-auth-adapter-and-site-owner.md)
- [0030: The magazine: a `cms` domain, public pages from layout rows, an admin in plain words](0030-magazine-domain.md)
- [0031: A unit is a folder with a fixed file set; imports stop at a depth limit](0031-unit-folders-and-depth.md)
- [0032: The frame has named sections and an icon-only rail](0032-frame-sections.md)

- [0033: A kind is fully drawn, reachable and typed](0033-kind-completeness.md)
- [0034: Library batch one replaces admin stand-ins](0034-library-batch-one.md)

- [0035: Pinned libraries with one owning boundary](0035-pinned-library-owners.md)
