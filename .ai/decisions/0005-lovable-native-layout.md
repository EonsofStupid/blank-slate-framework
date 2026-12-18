<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0005: Lovable-native layout (ADR-LAYOUT-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 2b plan

## Decision

- The web app stays at the project root. There is no `packages/` folder and no workspace.
- Three top-level folders are added because no platform convention covers them: `.ai/` (governance), `tokens/` (authored design tokens) and `devtools/` (extractable tools).

## Why

Lovable runs, previews and publishes the app from the root with bun, and adds the phone app in `expo/`. A monorepo layout works against that.

## Supersedes

Nothing. Extends 0001.
