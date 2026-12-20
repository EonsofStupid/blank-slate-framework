<!-- kind: plan | parent: README.md | owner: project | status: record -->

# Agents: the devtools overlay

Built on 2026-12-20 on branch `agents/devtools`, from a brief handed to a parallel agent: a floating ColdLight devtools overlay, opened with Ctrl+Shift+Q in development and staging, for permitted roles only. Not yet reviewed by the owner. Nothing here is a decision.

## What was built

| #   | Asked      | Built                                                                                                                                                                                                                                                                                                                            |
| --- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Overlay    | `src/domain/devfactory/devtools-overlay/`. A native `keydown` listener (`useToggleKey`, no hotkey library) reads Q by physical key with Shift and Ctrl or Cmd, no Alt, not repeated. A non-modal `dialog` over any page, built from Region, Stack, Cluster, Text and Button. Mounted in `src/routes/__root.tsx` after hydration. |
| 2   | Production | The root route holds `developerScreens ? lazy(import("@/domain/devfactory")) : null`, the same guard the `/dev` routes use (decision 0023). Proof below.                                                                                                                                                                         |
| 3   | RBAC       | `ACCESS` in `devtools-overlay/schema.ts`: admin sees all six tabs; editor sees Tokens, Kinds, Section styles; anonymous sees nothing, and the overlay neither draws nor listens. `mayOpen`, `tabsFor`, `roleFromRows` in `utils.ts`.                                                                                             |
| 4   | Role seam  | `useViewerRole(stage, source?)`. Until sign-in exists the development source answers: admin in development, previewable with the browser-storage key `coldlight:devtools-role`; nobody in staging. The real source reads the signed-in user's `cl_user_roles` rows and returns `roleFromRows.fn(rows)` (admin outranks editor).  |
| 5   | Tabs       | One feature each, made with `bun run new`: `token-browser`, `kind-inspector`, `section-inspector`, `rule-browser`, `stage-routes`, `dependency-register`. None exports a `screen`, so none is listed under `/dev`.                                                                                                               |
| 6   | Findings   | `devtools/bebop/findings.ts` reads the last run from BeBop's event log; `bebopFindings()` in `devtools/bebop/vite.ts` serves it on the dev server only at `/__coldlight/bebop-findings`. A staging build has no endpoint; the Rules tab says so.                                                                                 |
| 7   | Tests      | `src/test/domain/devtools-overlay.test.tsx`: shortcut toggles, Cmd variant, production hidden for every role, anonymous hidden, each role's tabs, arrows/Home/End, Escape and Close return focus, and each tab against its real source.                                                                                          |

## Sources each tab reads

Tokens: `src/lib/coldlight/generated/manifest.json`. Kinds: `RECIPES` from `generated/recipes.ts` and the authored `tokens/recipes/*.json`. Section styles: `SECTION_STYLES` and `tokens/section-styles/*.json`. Rules: `devtools/rules/registry.json`. Stage: `src/lib/stage.ts` (new export `stageSetting`) and the router's `routesByPath`. Dependencies: the generated `.ai/reference/dependencies.md`, parsed by its column headings. JSON and text are read with `import.meta.glob`, so no JSON-module setting changed.

## Production proof

`bun run build` (stage unset, so production), then a walk of every `import` from the client entry in `.output/public/assets/`: the overlay's code sits only in the chunk `section-lab-*.js`, which nothing reachable from the entry imports, the start manifest does not list, and the server bundle does not contain. It is still written to disk and served as a static file, as [server parking lot](../parking-lot-server.md) item 39 already records for the `/dev` screens. With `VITE_APP_STAGE=staging` the same walk reaches it.

## Decisions I would propose

1. **Devtools RBAC (ADR-COLDLIGHT, proposed).** The permission model is `ACCESS` above, keyed by `cl_user_roles.role` plus anonymous. The overlay appears only when the stage is not production and the role has a tab. Admin outranks editor.
2. **Staging default.** Until sign-in exists nobody sees the overlay in staging. The alternative, the development default in staging, would show it to anyone who opens the staging site.
3. **Findings endpoint.** Dev-server only, through a Vite plugin in `devtools/bebop/`; staging gets none.

## To swap at merge

- The tab strip (`devtools-overlay/ui/DevtoolsTabs.tsx`) becomes the native Tabs kind. Today a tab is a plain `button` holding ColdLight text; the selected tab shows only as unmuted text and the browser's focus ring.
- Focus handling in `ui/DevtoolsOverlay.tsx` (focus in on open, Escape closes, focus returns) becomes the new overlay primitives. There is no focus trap; it is non-modal by design.
- Placement is Tailwind layout (`fixed`, `inset-x-4`, `bottom-4`, `z-50`, `max-h-[85vh]`) until an overlay kind holds it.

## Rough, or not verified

- Cmd+Shift+Q on macOS is the system's log-out shortcut, and Ctrl+Shift+Q quits Firefox on Linux; the browser may never pass either to the page. Only headless Chromium on Linux was tried.
- The token list shows the first 40 matches. Clipboard copy was checked in tests with a stubbed clipboard, not in a real browser.
- Lovable's hosted preview was not tried.
