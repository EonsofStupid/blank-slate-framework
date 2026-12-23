# Pass 8a: every borrowed library on its latest version, each with one owner

Nothing is built until this is approved. Adapters that drive motion, z-axis, line, shape and axis come in the passes after this one; this pass only makes the ground level.

## Where your direction differs from common practice

- **Cloudflare is not a package to add here.** Lovable hosting already builds this app for Cloudflare through its own build settings. Adding Cloudflare's own tools beside it would give the app two competing build setups. "Cloudflare on latest" is therefore reached by updating Lovable's build package and the server builder, not by installing anything new.
- **Supabase is reached without its library in the adapters.** The database and sign-in adapters talk to Supabase directly, so the library version only affects the two generated connection files. It is updated, but nothing in ColdLight will depend on it.
- **Remotion makes video files; it is not an interaction library.** It also needs a paid company licence for teams above three people. It is installed and given an owner in this pass, but it stays out of the interaction adapters. Strike it from the plan if you do not want it.
- **Four of the twelve are already on their latest:** TanStack Pacer, Motion, Tailwind and Style Dictionary. They are confirmed and recorded, not changed.
- **TanStack Start, Router, the build tool and the server builder move together.** Lovable's build package sets the range they may sit in. They are updated as one group and proved by a full build; if the group cannot build, it is rolled back as a group and reported.

## What I need you to lift

The note from 20 December still keeps me out of package versions and the motion adapter folder. Approving this plan lifts both.

## What changes

| Library | Now | After |
| --- | --- | --- |
| TanStack Hotkeys | 1.0.1 | 1.1.0 |
| TanStack Pacer | 0.24.1 | unchanged, latest |
| TanStack Table | 9.3.1 | 9.3.7 |
| TanStack Query | 5.101.4 | 5.108.9 |
| TanStack Start | 1.168.61 | 1.170.2 |
| TanStack Router and its plugin | 1.170.42 / 1.168.43 | the versions Start 1.170.2 asks for |
| TanStack AI | not installed | 1.16.0, with its React part 1.5.0 |
| Motion | 15.0.3 | unchanged, latest |
| Remotion and its player | not installed | 4.0.551 |
| Supabase library | 2.120.1 | 2.121.0 |
| Tailwind | 4.3.5 | unchanged, latest |
| Style Dictionary | 5.8.1 | unchanged, latest |
| Lovable build package | 2.31.0 | 2.32.2 |
| Build tool, server builder | 8.1.7, June beta | 8.4.5, December release candidate |

Every version is pinned exactly; ranges such as `^` are removed from this list so a clone installs the same thing.

## One owner per library

- Each library above gets exactly one owning folder under `src/adapters/`, listed in the boundary check so nothing else can import it.
- New owners: TanStack AI under the existing `ai` adapter; Remotion under a new `video` folder; TanStack Query under a new `query` folder (today routes import it directly, which the rules do not allow for a borrowed library; the routes move to the owner's exports).
- No new behaviour is written. Owner folders that have no code yet hold only their README, as `hotkeys`, `motion` and `pacing` do today.

## The one pattern, and how it is broken on purpose

Pattern: **a pinned version with one owner.** New check `deps/pinned-owner`: fails when a listed library has a range instead of an exact version, has no owning folder, or is imported outside it. Broken three ways on purpose, each shown as BeBop XML with its correction.

## Proof

- Token output rebuilt and compared byte for byte with the committed output (Style Dictionary and Tailwind behave the same).
- Full gate and both builds (Lovable and self-hosted server) shown as pasted output.
- Browser run over the magazine pages, `/dev/kinds`, `/dev/patterns` and the admin frame, compared with screenshots taken before the change.
- A clean copy installed from the lockfile, gate run there.

## Records

Decision 0035 (pinned versions, one owner, Cloudflare through Lovable's build, Remotion kept out of interactions), ledger rows, parking-lot items for anything rolled back, the pass record and proof.

## Your uploaded notes

"One engine. Three surfaces" describes screens and rule counts from another of your projects (a rules screen grouped by scope, guided rejections with suggestions, a route-aware chat). None of it exists here. I am treating it as the brief for roadmap step 7e (the friendly BeBop screen) and saving that link to memory; nothing from it is built in this pass.

## Not in this pass

- The interaction adapters themselves: motion, z-axis, line, shape, axis. Proposed next: 8b motion and z-axis, 8c hotkeys and pacing, 8d line and shape.
- Any use of TanStack AI or Remotion in the app.
- Roadmap 7c to 7g; Pass 3e stays held.

## Technical details

- `bun add --exact` per group; `overrides` re-checked against the new tree; `engines` re-checked against what the new build tool needs.
- Group order: TanStack leaf libraries, then Query, then Start + Router + plugin + Lovable config + Vite + Nitro, then the new packages. Gate after each group so a failure names its group.
- `biome.json` restricted-import list and `fitness.config.json` library owners gain the new packages; `deps/pinned-owner` lives in `devtools/fitness/checks/` and is registered in `devtools/rules/registry.json`.
- Router's generated route tree and the server-function manifest are regenerated by the build, never edited.
