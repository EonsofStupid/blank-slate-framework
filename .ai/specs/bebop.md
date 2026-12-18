<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->

# BeBop: the rule-feedback loop

BeBop is the development-time rule-feedback tool. It is not the CMS and not a deployed product. It does not detect what other tools already detect.

## What it does

1. Runs each tool listed in [`bebop.config.json`](../../bebop.config.json) and reads its machine output.
2. Normalizes every problem to one finding shape ([`devtools/bebop/schema.ts`](../../devtools/bebop/schema.ts)).
3. Looks the rule up in the registry ([`devtools/rules/registry.json`](../../devtools/rules/registry.json)), which holds the problem, the pattern to return to, the remediation, how to extend, and the rule's id, version, scope, source and author.
4. Emits one XML message in one shape, whichever tool found the problem.
5. Fails the build with that message ([`devtools/bebop/vite.ts`](../../devtools/bebop/vite.ts), build only; the preview is never blocked).
6. Logs each finding and, on the next run, its outcome: `resolved` or `persisted`.

## Rule sources

| Source               | Machine output                                                 | Reader                                                                     | State                                                                    |
| -------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Biome                | SARIF 2.1.0 (`biome lint --reporter=sarif`)                    | [`devtools/bebop/readers/sarif.ts`](../../devtools/bebop/readers/sarif.ts) | built                                                                    |
| Biome GritQL plugins | SARIF, same reader                                             | same                                                                       | no plugin written yet                                                    |
| Style Dictionary     | SARIF 2.1.0 (`node devtools/renderforge/cli.ts check --sarif`) | same                                                                       | built: the RF rules, see [the ColdLight spec](coldlight.md)              |
| Fitness functions    | SARIF 2.1.0 (`node devtools/fitness/cli.ts --sarif`)           | same                                                                       | built: the `kb/` rules, see [the knowledge-base spec](knowledge-base.md) |

## Rule ids

A fitness finding carries its registry id directly. Biome reports every restricted import under one id, `lint/style/noRestrictedImports`. To tell our rules apart, each message in [`biome.json`](../../biome.json) starts with `[bebop:<registry id>]`. The reader lifts that tag into the finding's rule id. A finding with no tag keeps the tool's own id and is emitted with `registered="false"`; it still fails the build.

## The message

```xml
<bebop version="1" findings="1" tool-failures="0">
  <instruction>Fix the code at each location. Do not edit the rule, its configuration or the registry to make this pass.</instruction>
  <finding tool="biome" rule="boundary/feature-entry" tool-rule="lint/style/noRestrictedImports" registered="true" rule-version="1" scope="..." author="...">
    <location file="src/lib/x.ts" line="2" column="28"/>
    <problem>...</problem>
    <tool-message>...</tool-message>
    <pattern ref=".ai/specs/architecture.md#boundaries">...</pattern>
    <remediation>...</remediation>
    <extend>...</extend>
  </finding>
</bebop>
```

A tool whose output cannot be read becomes a `<tool-failure>` and fails the run. It is never treated as clean.

## The log

[`node_modules/.cache/bebop/events.jsonl`](../../node_modules/.cache/bebop/events.jsonl), one JSON object per line: `finding`, `outcome`, `run`. It is local to the machine that ran the build and is not committed. Moving it to the database is a later pass.

## Checks

| Must                                                                         | Check                                                                                            |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| A real rule break produces the XML, a failed run and a logged outcome        | [`src/test/devtools/bebop.test.ts`](../../src/test/devtools/bebop.test.ts)                       |
| Every enforced import rule has a registry entry, and every entry is enforced | [`src/test/governance/bebop-registry.test.ts`](../../src/test/governance/bebop-registry.test.ts) |
| Every pattern reference points at a file that exists                         | same                                                                                             |
| The build itself fails with the message                                      | run by hand; result in [`.ai/plans/bebop-feedback-test.md`](../plans/bebop-feedback-test.md)     |

Not yet true: the message reaching the AI without the AI running the build. See that test and parking lot item 4.

## Extracting it

[`devtools/bebop/`](../../devtools/bebop/) needs only `arktype`, Node's standard library and, for the build hook, Vite's plugin type. Copy the folder, write a [`bebop.config.json`](../../bebop.config.json) and a registry for the new project.
