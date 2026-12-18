<!-- kind: spec | parent: ../MAP.md | owner: project | status: guidance -->

# Layout: Lovable-native

The governing rule: where Lovable, TanStack Start, Style Dictionary or another tool in use has a convention, it is used unchanged. Our own name or folder exists only where no standard one does.

## What Lovable expects

| Path                               | Job                                                                                                       | State                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| project root                       | The web app lives here, not in a subfolder. One [`package.json`](../../package.json), installed with bun. | exists                                  |
| `vite.config.ts`                   | TanStack Start on Vite, through Lovable's config package.                                                 | exists                                  |
| [`AGENTS.md`](../../AGENTS.md)     | Rules the AI reads on every message.                                                                      | exists                                  |
| [`src/routes/`](../../src/routes/) | One file per page. Thin; imports from domains.                                                            | exists                                  |
| [`src/lib/`](../../src/lib/)       | Server functions and helpers.                                                                             | exists                                  |
| `supabase/migrations/`             | SQL migrations.                                                                                           | not created; the backend is not enabled |
| `expo/`                            | The phone app, created by Lovable on request.                                                             | not created                             |

## What we add, because no standard exists

| Path                                             | Job                                                  | State                         |
| ------------------------------------------------ | ---------------------------------------------------- | ----------------------------- |
| [`.ai/`](../)                                    | Governance: map, lexicon, specs, plans, parking lot. | this pass                     |
| [`tokens/`](../../tokens/)                       | Authored design tokens, DTCG JSON.                   | README only; Pass 3 fills it  |
| [`src/styles/`](../../src/styles/)               | Generated token CSS.                                 | README only; Pass 3           |
| [`src/lib/coldlight/`](../../src/lib/coldlight/) | The UI library.                                      | README only; Pass 3           |
| [`src/core/`](../../src/core/)                   | The contracts every unit is built with.              | exists (Pass 2b)              |
| [`src/domain/`](../../src/domain/)               | One folder per domain, one per feature inside it.    | exists; no product domain yet |
| [`src/adapters/`](../../src/adapters/)           | Contracts and providers for external services.       | exists (Pass 1)               |
| [`devtools/`](../../devtools/)                   | Extractable development tools; BeBop is the first.   | this pass                     |

There is no `packages/` folder and no workspace. Web and phone do not share source through packages. One domain and one API are kept as strict folders inside `src/` with enforced import rules.

## Tokens for web and phone

One source, two outputs, not a shared folder:

- The authored source is [`tokens/`](../../tokens/).
- Style Dictionary writes CSS custom properties to `src/styles/tokens.css` for the web.
- Style Dictionary writes a JavaScript token module into `expo/` for the phone. React Native has no CSS custom properties.
- Nothing generated is edited by hand. Nothing is imported across `src/` and `expo/` for tokens.
- Token values stay platform-neutral. CSS-only syntax is produced by the build, never stored in a token.

Status: guidance. Pass 3 builds it and adds the checks.

## Phone contract

- Lovable builds the phone app as a standard Expo and React Native project in `expo/`.
- A project gets one phone app and it cannot be removed once added. It is not added as a test.
- Tokens arrive as a generated module; data arrives through the API.

Status: guidance. Open points are in [`.ai/parking-lot.md`](../parking-lot.md).
