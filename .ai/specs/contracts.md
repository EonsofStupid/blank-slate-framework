<!-- kind: spec | parent: ../MAP.md | owner: project | status: enforced -->

# Contracts

Every unit of code in a domain is one of six kinds. Each kind has one base file in [`src/core/contracts/`](../../src/core/contracts/). Decision: [`.ai/decisions/0009-contracts-and-generation.md`](../decisions/0009-contracts-and-generation.md).

## Why a function and not a base class

A base file exports a `define<Kind>()` function, not a class to extend. A React hook or component cannot usefully extend a class, and a function can check a declaration when the module loads. The result is a sealed, read-only unit.

## Each base file has three parts

1. An ArkType schema for what a unit of that kind must declare.
2. A define function that checks the declaration and returns the unit. A wrong declaration throws a `ContractError` naming the unit and every problem.
3. A suite in [`src/test/contracts/unit.contract.ts`](../../src/test/contracts/unit.contract.ts) that every unit of that kind must pass.

## Kinds

| Kind    | File in a feature     | Built with                   | Must declare                                            | The suite proves                                                         |
| ------- | --------------------- | ---------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------ |
| feature | `feature.ts`          | `defineFeature`              | domain, name, summary                                   | names are folder names; the manifest matches its folder                  |
| service | `<feature>.server.ts` | `defineService`, `operation` | operations, each with input schema, output schema, work | bad input is rejected before the work runs                               |
| util    | `utils.ts`            | `defineUtil`                 | a pure function and at least one example                | each example returns what it says, twice, without changing its arguments |
| hook    | `hooks.ts`            | `defineHook`                 | a function named `use...`                               | the name React and the linter rely on                                    |
| plugin  | `plugin.ts`           | `definePlugin`               | a dotted slot, an order, a contribution                 | the slot and order are well formed                                       |
| ui      | `ui/<Name>.tsx`       | `defineUi`                   | a props schema, a render function, example props        | every example renders; props outside the schema are refused              |

A service validates in both directions: input before the work, output after it. A ui unit checks its props before drawing.

## What a person writes, and what is generated

A person writes `feature.ts`, `schema.ts`, the README and only the unit files the feature needs. Entry files, the registries and the index of domains are generated. How files are generated: [`.ai/specs/generation.md`](generation.md).

## Changing a kind

Change its base file and its suite together. The suites then fail for every unit that no longer fits, which is the list of what to update. A new kind needs a decision.

## Checks

| Must                                                      | Check                                                                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| A unit file exports a unit built with its define function | fitness, rule `contract/define`                                                                            |
| A value is a unit only if a define function made it       | `isUnit`, proven in [`src/test/contracts/contracts.test.tsx`](../../src/test/contracts/contracts.test.tsx) |
| Every unit a registry exports passes its kind's suite     | `src/test/contracts/registry.test.ts`                                                                      |
| [`src/core/`](../../src/core/) imports nothing above it   | Biome, rule `boundary/core-upward`                                                                         |

Not built: plugin slots have no host yet, so nothing reads a contribution. See the parking lot.
