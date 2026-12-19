<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0019: Developer screens run in development only (ADR-STRUCTURE-002)

Date: 2026-12-19
Status: accepted, by the owner's approval of the Pass 3b plan

## Decision

- Screens for the people building ColdLight live in the domain `src/domain/devfactory/` and are reached under `/dev/`.
- Such a route answers not-found outside development, and imports its domain lazily and only in development, so the published app does not carry the code.
- A developer screen writes no file. It shows a proposed change to copy.

## Why

One Lovable project publishes one build, so a screen cannot be removed from it by configuration. A guard on `import.meta.env.DEV` is what the bundler can act on.

## Open

How a proposed change reaches the repository (a pull request or a direct commit) is not decided.

## Checks

`src/test/app-routing.test.tsx`.

## Supersedes

Nothing.
