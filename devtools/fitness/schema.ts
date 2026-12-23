// Fitness function data shapes. The config is project data and is validated before use.
import { type } from "arktype";

export const SizeClass = type({
  /** Regular expression tested against the file's path from the project root. First match wins. */
  match: "string > 0",
  "exempt?": "boolean",
  "minLines?": "number.integer >= 1",
  "maxLines?": "number.integer >= 1",
  "maxBytes?": "number.integer >= 1",
  /** A begin and end marker; the text between them, markers included, is not counted. */
  "outside?": ["string > 0", "string > 0"],
});
export type SizeClass = typeof SizeClass.infer;

export const KbConfig = type({
  /** The file every governed file must be reachable from. */
  root: "string > 0",
  maxHops: "number.integer >= 1",
  /** Path prefixes whose markdown files are not governed (test fixtures). */
  exclude: "string[]",
  required: "string[]",
  taxonomy: {
    under: "string > 0",
    kinds: "string[] >= 1",
    owners: "string[] >= 1",
    statuses: "string[] >= 1",
  },
  sizes: SizeClass.array(),
  "redirects?": {
    /** Path prefixes that may hold nothing but generated redirect stubs. */
    roots: "string[] >= 1",
    /** The exact first line of a generated stub. */
    marker: "string > 0",
  },
  /** Path prefixes holding history, where an old path in backticks is not a dead pointer. */
  historical: "string[]",
  ledger: {
    dir: "string > 0",
    kinds: "string[] >= 1",
    decisions: "string > 0",
    acceptedStatus: "string > 0",
  },
});
export type KbConfig = typeof KbConfig.infer;

export const DefineRule = type({
  /** File name inside a feature; `{feature}` is the feature's folder name, `*` any name. */
  file: "string > 0",
  factory: "string > 0",
  "exportName?": "string > 0",
});

export const DomainConfig = type({
  roots: "string[]",
  /** Folders whose source files have their imports checked. */
  scan: "string[]",
  alias: { prefix: "string > 0", path: "string > 0" },
  /** Importers under these prefixes may reach into a domain (tests). */
  exemptImporters: "string[]",
  entries: "string[] >= 1",
  rootFiles: "string[]",
  domain: { required: "string[]", optional: "string[]" },
  feature: { required: "string[]", optional: "string[]", folders: "string[]" },
  define: DefineRule.array(),
});
export type DomainConfig = typeof DomainConfig.infer;

export const StyleConfig = type({
  /** File endings that mark a stylesheet. */
  extensions: "string[] >= 1",
  /** The one stylesheet a person may touch. It holds imports only. */
  entry: "string > 0",
  /** Stylesheets a build writes. Everything else with a stylesheet ending is a finding. */
  generated: "string[]",
  /** At-rules the entry may use, such as `@import`. */
  entryAllows: "string[] >= 1",
  /** Inline styles in code: the one helper a `style` prop may be given, and where to look. */
  "inline?": {
    /** File endings that hold markup. */
    extensions: "string[] >= 1",
    /** Folders to look in. */
    roots: "string[] >= 1",
    /** The helper that may follow `style={`. */
    helper: "string > 0",
    /** Path prefixes left out, each with a reason recorded in the spec. */
    exempt: "string[]",
  },
});
export type StyleConfig = typeof StyleConfig.infer;

export const LayerRule = type({
  /** The layer's folder, below the library root. It holds one folder per unit. */
  path: "string > 0",
  /** Files every unit folder holds. `{unit}` is the folder's name; a list means any one of them. */
  required: type("string | string[]").array(),
  /** Files a unit folder may hold. */
  optional: "string[]",
  /** A unit here is a kind with a recipe: it must have one, may have one, or never has one. */
  recipe: "'required' | 'optional' | 'none'",
});
export type LayerRule = typeof LayerRule.infer;

export const StructureConfig = type({
  library: {
    root: "string > 0",
    /** Files a layer folder may hold beside its unit folders. */
    files: "string[]",
    layers: LayerRule.array().atLeastLength(1),
    /** Folder of recipes, one `<kind>.json` each. */
    recipes: "string > 0",
    /** Folder of a kind's own tokens, one `<kind>.json` each. */
    tokens: "string > 0",
  },
  depth: {
    /** Folders whose source files have their imports checked. */
    scan: "string[]",
    alias: { prefix: "string > 0", path: "string > 0" },
    /** How many folders deep a file may sit and still be imported from outside its boundary. */
    limit: "number.integer >= 1",
    /** Folders with their own limit. The longest match wins. */
    deeper: type({ under: "string > 0", limit: "number.integer >= 1" }).array(),
    /** Importers under these prefixes are not checked (tests). */
    exemptImporters: "string[]",
  },
});
export type StructureConfig = typeof StructureConfig.infer;

export const DependencyConfig = type({
  packages: type({
    name: "string > 0",
    owner: "string > 0",
    allowed: "string[]",
    "pending?": "boolean",
  }).array(),
  exempt: "string[]",
});
export type DependencyConfig = typeof DependencyConfig.infer;

export const Config = type({
  /** Folder names never walked. */
  ignore: "string[]",
  kb: KbConfig,
  "domain?": DomainConfig,
  "style?": StyleConfig,
  "structure?": StructureConfig,
  "deps?": DependencyConfig,
});
export type Config = typeof Config.infer;

export interface Finding {
  ruleId: string;
  file: string;
  line: number;
  message: string;
}

export class FitnessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FitnessError";
  }
}
