Pass 2: Lovable-native layout, .ai governance, modular architecture and BeBop's feedback loop

Revised against a freshly generated tree of 52 files.

SCOPE

This pass produces documentation, decisions, a small enforced architecture

skeleton and one real BeBop feedback path.

It builds no product screens, CMS, site factory, data sources or database.

It does not add the phone app.

Pass 3 (design tokens and UI foundations) follows once these notes are approved.

GOVERNING RULE

Where Lovable, TanStack Start, Style Dictionary or another tool in use already

has a convention, we use it unchanged. Our own name or folder exists only where

no standard one does. If an instruction conflicts with a platform convention,

stop and say so before writing anything.

PLATFORM BEFORE PRODUCTS

- BeBop is the development-time rule-feedback tool. It is not the CMS and not a

  deployed product.

- The broader platform is the product we are structuring now. [somd.app](http://somd.app) is far

  away and eventually becomes one product deployed and managed internally by

  that platform.

- Common hosting targets and repeated provider catalogs are platform concerns.

  Their contracts and catalogs must be reusable across products and services,

  with no [somd.app](http://somd.app) names or assumptions in them.

- Where a newly built site lives remains open. This pass does not choose between

  tenants in one published app, separately published Lovable projects, or

  another hosting model.

WHAT "LOVABLE-NATIVE" MEANS

The layout Lovable itself expects:

  project root            the web app lives here, not in a subfolder

    package.json          one package, installed with bun (bun.lock)

    vite.config.ts        TanStack Start on Vite

    [AGENTS.md](http://AGENTS.md)             rules the AI reads on every message

    tokens/               authored design tokens, DTCG JSON (Pass 3 fills it)

    .ai/                  governance: map, lexicon, decisions, specs, plans

    src/routes/           one file per page; thin, imports from features

    src/lib/              server functions and helpers

    src/lib/coldlight/    the UI library, one child folder per job

    src/features/         one folder per boundary

    src/styles/           generated token CSS (Pass 3)

    supabase/migrations/  SQL migrations (no tables in this pass)

    expo/                 the phone app, created by Lovable on request (not yet)

Web and phone do not share source through workspace packages. There is no

packages/* folder. One domain and one API are kept as strict folders inside

src/ with enforced import rules.

TOKENS FOR WEB AND PHONE

"One set of tokens for both" is met by one source and two outputs, not by a

shared folder:

- The authored source is tokens/ at the project root.

- Style Dictionary writes CSS custom properties to src/styles/tokens.css for

  the web.

- Style Dictionary writes a JavaScript token module directly into expo/ for

  the phone. React Native has no CSS custom properties.

- Nothing generated is edited by hand. Nothing is imported across src/ and

  expo/ for tokens.

- Token values stay platform-neutral. CSS-only syntax is produced by the build,

  never stored in a token.

This pass only records the rule. Pass 3 builds it.

MODULAR ARCHITECTURE

Layers, each importing only from the ones listed before it:

  1. tokens/                authored values

  2. generated output       src/styles/, src/lib/coldlight/generated/

  3. src/lib/coldlight/     generated, resolver, primitives, components,

                            patterns, templates

  4. src/features/          boundaries

  5. src/routes/            pages

Boundary rules:

- A boundary is src/features/<boundary>/ with the same files every time:

  [README.md](http://README.md), index.ts, schema.ts, server.ts, components/.

- Other code imports a boundary through its index.ts only.

- src/lib/coldlight/ never imports from src/features/ or src/routes/.

- No ColdLight file sits loose in src/lib/. src/lib/ stays the home for server

  functions and helpers.

- Hosting-target and provider-catalog contracts are boundaries with no product

  names in them.

- This pass creates the skeleton and the rules. It creates no product

  boundaries.

.AI GOVERNANCE

  .ai/[MAP.md](http://MAP.md)            which file answers which question, with status

  .ai/lexicon/          the terms; no synonyms are invented

  .ai/decisions/        accepted decisions (ADR-BEBOP-001 is accepted)

  .ai/specs/            architecture and contracts

  .ai/plans/            what is being built now

  .ai/[parking-lot.md](http://parking-lot.md)    what is undecided and what it blocks

Rules:

- One fact lives in one file. Other files link to it.

- Every "must" names the check that enforces it. A rule with no check is

  labelled guidance.

- A decision is never edited to mean something else. A new decision names what

  it supersedes.

- The AI never writes or edits .ai/decisions/ or [AGENTS.md](http://AGENTS.md). It proposes in

  .ai/plans/ and stops.

BEBOP'S FEEDBACK LOOP

BeBop does not detect what other tools already detect.

- Rule sources: Biome with GritQL plugins, Style Dictionary build errors, and

  fitness functions for folder layout and imports.

- BeBop reads their output, looks up the rule in its registry, attaches the

  remediation (what is wrong, the pattern to return to, how to extend), fails

  the build with that message, and logs the event per project.

- Each rule has an id, version, scope, source and author.

The one real path in this pass: the import-boundary rule.

  a. Write a file that imports across a boundary without going through index.ts.

  b. The check fails the build.

  c. The failure carries the remediation message.

  d. Record whether Lovable's agent reads the message and fixes the import, or

     edits the rule instead.

VALIDATION LIBRARY

ArkType is the target. Zod is replaced only after this gate passes on one route:

  a. the route validator accepts an ArkType Type directly

  b. Lovable's phone client generation still works from that route

  c. validation runs on the deployed server runtime and inside Expo

If (b) fails, Zod stays on public API route schemas only and ArkType is used

everywhere else. Migration is incremental: existing Zod schemas are wrapped

inside ArkType types, not mass-rewritten. When the gate passes, the phone-side

schemas are migrated and the client regenerated.

This pass records the gate. It does not migrate anything.

PHONE APP

- Lovable builds it as a standard Expo and React Native project in expo/.

- A project gets one mobile app, and it cannot be removed once added. It is not

  added in this pass or to this project as a test.

- This pass documents the phone contract only: tokens arrive as a generated

  module, data arrives through the API.

NOT CONFIRMED

Each item is recorded in .ai/[parking-lot.md](http://parking-lot.md) and must be verified before any

design relies on it.

  1. Whether the phone app can import shared source files from src/.

  2. Whether the phone talks to the web through public API routes with a typed

     client that Lovable generates from route schemas, and which schema library

     that generator reads.

  3. Whether a Style Dictionary step runs inside a Lovable build, or generated

     files must be committed.

  4. Whether a failed build's message reaches Lovable's agent.

  5. Where a newly built site lives.

DELIVERABLES OF THIS PASS

  - [AGENTS.md](http://AGENTS.md) with the rules above

  - the .ai/ files listed above, including the parking lot

  - empty folders with a README stating each one's job and rules

  - the import-boundary check and its remediation message

  - the result of the BeBop feedback test, steps a to d

Stop after these. Do not start Pass 3.