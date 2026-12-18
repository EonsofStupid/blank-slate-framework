<!-- kind: lexicon | parent: README.md | owner: owner | status: guidance -->

# Lexicon: scope and enforcement

From the owner's ColdLight lexicon of 2026-12-17. The words for what RenderForge and ColdLight own, and for how rules are checked. A word already in [the main lexicon](README.md) keeps the meaning given there, and where an entry here and an accepted decision disagree, the decision wins.

## Scope and ownership

RenderForge is the bridge: it parses the authored JSON once and emits what each target framework consumes. ColdLight owns every layer above the framework, and anything it does not own yet sits behind an adapter.

| Term                | Definition                                                                                                                                        | Industry equivalent                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Bridge              | RenderForge's role: one JSON source in, one output set per target                                                                                 | Cross-platform token compiler         |
| Target              | A framework RenderForge emits for. TanStack Start is the one being built and Svelte 5 exists; Next.js and native are later ideas, not commitments | Platform                              |
| Borrowed dependency | A third-party library used until ColdLight builds its own: Motion, React Flow, TanStack Table, Zustand, Jotai                                     | Vendor dependency                     |
| Library adapter     | The owned folder a borrowed dependency sits behind, `src/adapters/<name>/`, so replacing it changes one folder                                    | Adapter                               |
| Application plugin  | An extension to the app: new kinds, patterns, section styles, content fields                                                                      | Extension                             |
| AI plugin           | An extension to the assistant: skills, tools, rules                                                                                               | Agent skill, MCP server               |
| Clyffy              | The built-in assistant, designed to work with the user's own AI subscriptions and get the most from them                                          | Bring-your-own-subscription assistant |

- **Motion values are tokens.** DTCG defines duration, cubic-bezier and transition types, so timing lives in `tokens/` and the Motion library only plays it.
- **Next.js shares the React primitives.** It differs from TanStack Start in routing and in the server component boundary, not in the component library.

## Enforcement

RenderForge builds; BeBop checks. The definitions below follow [decision 0012](../decisions/0012-bebop-sensor-layer.md).

| Term                | Definition                                                                                                                    | Industry equivalent       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| RenderForge         | The macro processor: the Style Dictionary config, its hooks and the resolver                                                  | Design token build system |
| Harness             | Everything around the AI that keeps its output correct                                                                        | Harness engineering       |
| Guide               | An instruction the AI reads before it writes: AGENTS.md, skills                                                               | Feedforward control       |
| BeBop               | The sensor layer: rule registry, enforcement and event log                                                                    | Sensor, feedback control  |
| Rule                | One check with an id, version, scope and author                                                                               | Policy as code            |
| Rule source         | Where a rule fires from: a Style Dictionary build error, a Biome or GritQL plugin, a fitness function, a golden pattern check | Linter, structural test   |
| Remediation message | The XML error: what is wrong, the pattern to return to, how to extend                                                         | Error message as prompt   |
| Gate                | A stop the AI cannot skip, such as a failed build                                                                             | Deterministic gate        |
| Event               | One recorded firing of a rule, kept per project                                                                               | Enforcement telemetry     |
| Outcome             | What happened after a firing: fixed, evaded or abandoned                                                                      | Fix rate                  |
