<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0035: Pinned libraries with one owning boundary

Date: 2026-12-23
Status: accepted by approval of Pass 8a, with release-safety choices recorded below

## Decision

- The approved dependency list uses exact versions, not ranges. Its owner paths are data in `fitness.config.json`; `deps/pinned-owner` checks declarations, owner folders and imports, alongside Biome's existing library boundary.
- Query gets a transparent library surface in `src/adapters/query/`. Existing callers move to it without changing caching, data or behaviour. No service-neutral cache contract is invented.
- Remotion and its player belong to `src/adapters/video/`. They are installed together but have no app implementation. Video composition is not ColdLight interaction motion.
- TanStack AI belongs to the existing AI boundary; installation is not implementation of an AI provider. No model call or chat is added.
- Lovable's build configuration remains the Cloudflare-oriented path. Do not add a competing Cloudflare Vite plugin. A local build is not a published deployment.
- Start, Router, router-plugin, Lovable configuration, Vite and Nitro move as one tested build group. Do not retain a partially updated group when required versions cannot install.
- Keep the 24-hour release guard. The owner explicitly exempted Start, Router, router-plugin and TanStack AI after correcting an earlier choice to keep them guarded. Newly blocked internal packages require separate explicit approval.

## Why

ColdLight owns its generated styling and interactions; borrowed packages need predictable ownership before the later interaction passes. Exact versions make the manifest reproducible while the lockfile fixes transitive versions.

## Checks

`deps/pinned-owner`, the existing expanded library-boundary suite, deliberate XML failures, the full gate and build. Evidence and unverified items: [Pass 8a](../plans/pass-8a.md).

## Supersedes

No previous architecture decision. Extends library ownership from decisions 0013 and 0027; package upgrades do not supersede those contracts. All prior boundaries and platform-generated file exceptions remain.
