<!-- kind: reference | parent: ../MAP.md | owner: project | status: guidance -->

# ArkType reference

Version: 3.0.10 (pinned). Everything below was run against this version in this repo; do not rely on recalled API shapes, and re-verify after an upgrade.

## Verified behaviour

```ts
import { type } from "arktype";

const Note = type({ title: "string > 0", "priority?": "number.integer" });

const out = Note(input); // returns the value, or an errors object
if (out instanceof type.errors) out.summary; // "title must be ...\npriority must be ..."
Note.assert(input); // throws TraversalError instead
type NoteOut = typeof Note.infer; // output type
type NoteIn = typeof Note.inferIn; // input type
```

- Optional keys are written `"key?"`. Defaults are written in the definition: `type({ n: "number = 5" })`.
- Undeclared keys are kept by default. Use `Schema.onUndeclaredKey("reject")` to refuse them or `"delete"` to strip them.
- Every schema implements Standard Schema v1 at `Schema["~standard"]` (`vendor: "arktype"`).

## With TanStack Start

- Server functions: `createServerFn().inputValidator(assertInput(Schema))`. The handler's `data` is typed from the schema. Covered by [`src/test/schemas.test.ts`](../../src/test/schemas.test.ts).
- TanStack validators also accept a Standard Schema object directly, so a schema can be passed as-is. Search-param validation (`validateSearch`) has not been exercised in this repo yet; confirm it on the first route that needs it and record the result here.

## Conventions

1. Define every `type()` at module scope, never inside a handler, loop or component.
2. Schemas live in `src/lib/schemas/<domain>.ts`; `shared.ts` holds only `assertInput` and `clampInt`.
3. Validate shape with the schema; correct drifting numbers with `clampInt`; reject anything that looks like tampering.
4. Data read back from storage is untrusted and is validated again on read.
5. Export the schema and derive types from it; do not duplicate a TypeScript type.
