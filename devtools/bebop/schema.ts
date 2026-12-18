// BeBop's data shapes. Everything BeBop reads from disk or from another tool is untrusted
// and passes through one of these before it is used.
import { type } from "arktype";

/** One problem, in the same shape whichever tool found it. */
export const Finding = type({
  tool: "string > 0",
  /** The registry id when the tool's message carries a `[bebop:<id>]` tag, else the tool's own id. */
  ruleId: "string > 0",
  toolRuleId: "string > 0",
  file: "string > 0",
  line: "number.integer >= 0",
  column: "number.integer >= 0",
  message: "string",
});
export type Finding = typeof Finding.infer;

export const Rule = type({
  id: "string > 0",
  version: "number.integer >= 1",
  /** The tool that detects it. BeBop never detects anything itself. */
  source: "string > 0",
  scope: "string > 0",
  author: "string > 0",
  problem: "string > 0",
  pattern: { ref: "string > 0", summary: "string > 0" },
  remediation: "string > 0",
  extend: "string > 0",
});
export type Rule = typeof Rule.infer;

export const Registry = type({ version: "1", rules: Rule.array() });
export type Registry = typeof Registry.infer;

export const Source = type({
  tool: "string > 0",
  format: "'sarif'",
  /** Program and arguments, run from the project root. Its stdout is the machine output. */
  command: "string[] >= 1",
});
export type Source = typeof Source.infer;

export const Config = type({
  registry: "string > 0",
  log: "string > 0",
  sources: Source.array(),
});
export type Config = typeof Config.infer;

/** The part of SARIF 2.1.0 BeBop reads. */
export const Sarif = type({
  runs: type({
    "results?": type({
      "ruleId?": "string",
      "message?": { "text?": "string" },
      "locations?": type({
        "physicalLocation?": {
          "artifactLocation?": { "uri?": "string" },
          "region?": { "startLine?": "number", "startColumn?": "number" },
        },
      }).array(),
    }).array(),
  }).array(),
});

/** One line of the event log. */
export const LogRecord = type({
  at: "string",
  type: "'run'",
  ok: "boolean",
  keys: "string[]",
})
  .or({
    at: "string",
    type: "'finding'",
    key: "string",
    tool: "string",
    ruleId: "string",
    file: "string",
    line: "number",
    registered: "boolean",
  })
  .or({
    at: "string",
    type: "'outcome'",
    key: "string",
    outcome: "'resolved' | 'persisted'",
  });
export type LogRecord = typeof LogRecord.infer;

export class BebopError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BebopError";
  }
}

/** Validates untrusted data or throws a BebopError naming what was being read. */
export function parse<T>(
  schema: (data: unknown) => T | InstanceType<typeof type.errors>,
  data: unknown,
  what: string,
): T {
  const out = schema(data);
  if (out instanceof type.errors) throw new BebopError(`${what} is not valid: ${out.summary}`);
  return out;
}
