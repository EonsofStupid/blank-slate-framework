<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0012: BeBop is the sensor layer (ADR-BEBOP-001)

Date: 2026-12-18
Status: accepted, by the owner's approval of the Pass 3a plan

## Decision

The owner's ADR-BEBOP-001, accepted on 2026-12-17, is recorded here under this project's numbering.

- RenderForge builds; BeBop checks. BeBop is the sensor layer of the harness: a rule registry, enforcement and an event log. It turns a rule violation into a hard error the AI must act on.
- BeBop adds sensors where the platform has none. It does not replace a platform's own sensor.
- Rules fire from, in build order: Style Dictionary build errors, Biome rules and GritQL plugins, fitness functions, golden-pattern checks.
- The gate is a failed build or typecheck. Earlier gates, such as commit hooks, are optional.
- Each rule has an id, version, scope, source and author. The message carries what is wrong, the pattern to return to, and how to extend.
- The event log is per project. Findings use SARIF.

## Built, and not built

Built: the registry, the SARIF readers, the XML message, the build gate, the log, and Style Dictionary as a rule source (this pass).

Not built, and not to be relied on: a registry managed through a screen; logging a rule change made outside it; the outcomes fixed, evaded and abandoned (the log records persisted and resolved); golden-pattern checks; GritQL plugins; the generated Lovable guide files.

## Why

A guide tells the AI what to do before it writes; a sensor tells it what went wrong after. Both must point at the same pattern.

## Checks

`src/test/devtools/bebop.test.ts`, `src/test/governance/bebop-registry.test.ts`.

## Supersedes

Nothing. It extends 0004, which still holds: BeBop reads other tools' output and detects nothing itself.
