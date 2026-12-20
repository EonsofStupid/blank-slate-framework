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
  /** Tailwind classes in code: where only layout utilities may be written. */
  "tailwind?": {
    /** File endings that hold class names. */
    extensions: "string[] >= 1",
    /** Folders to look in. */
    roots: "string[] >= 1",
    /** Attributes and keys whose string value is a list of classes, such as `className`. */
    attributes: "string[] >= 1",
  },
});
export type StyleConfig = typeof StyleConfig.infer;

export const KindConfig = type({
  /** Folders whose `.json` file names are kind names: the component tokens and the recipes. */
  sources: "string[] >= 1",
  /** Files every kind must have; `{kind}` is the kind's name. */
  files: "string[] >= 1",
  /** Folders whose code draws kinds; a kind must be drawn by at least one file in them. */
  drawnIn: "string[] >= 1",
  /** File endings of the code that draws kinds. */
  extensions: "string[] >= 1",
});
export type KindConfig = typeof KindConfig.infer;

export const Config = type({
  /** Folder names never walked. */
  ignore: "string[]",
  kb: KbConfig,
  "domain?": DomainConfig,
  "style?": StyleConfig,
  "kinds?": KindConfig,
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
