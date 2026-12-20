// Scaffold's config shape. The config and the templates are project data, kept outside this folder.
import { type } from "arktype";

export const Root = type({
  /** A folder holding `<domain>/<feature>/` folders. */
  path: "string > 0",
  /** The module unit files import their define functions from. */
  contracts: "string > 0",
});
export type Root = typeof Root.infer;

export const Redirect = type({
  /** The old path, inside one of the redirect roots. */
  from: "string > 0",
  /** Where the content lives now, from the project root. */
  to: "string > 0",
  /** One sentence added to the stub, for a reader who was told to do more than read. */
  "note?": "string > 0",
});
export type Redirect = typeof Redirect.infer;

export const Config = type({
  /** First line of every generated file, inside that file type's comment marks. */
  header: "string > 0",
  /** Where `new` writes by default is the first root. */
  roots: Root.array().atLeastLength(1),
  /** Folder holding root/, domain/ and feature/ templates. */
  templates: "string > 0",
  feature: {
    /** Files re-exported by a feature's index.ts, in order. `{feature}` and `*` are patterns. */
    client: "string[]",
    /** Files re-exported by a feature's index.server.ts. */
    server: "string[]",
  },
  "redirects?": {
    /** Folders that hold nothing but generated stubs. A stub left there with no entry is removed. */
    roots: "string[] >= 1",
    /** Template for one stub, inside the templates folder. */
    template: "string > 0",
    entries: Redirect.array(),
  },
  "instructions?": {
    /** Markdown file whose first table maps a task to the files to read first. */
    source: "string > 0",
    output: "string > 0",
    /** Template for the text a person pastes, inside the templates folder. */
    template: "string > 0",
    /** Lines written above the pasted text. */
    preamble: "string[]",
  },
  "tree?": {
    output: "string > 0",
    /** Regular expressions for paths left out of the tree. */
    skip: "string[]",
    /** Lines written above the tree. */
    preamble: "string[]",
  },
  "kind?": {
    /** One authored file per entry: a template inside the templates folder, and where it goes. */
    files: type({ template: "string > 0", to: "string > 0" }).array().atLeastLength(1),
    /** The library's entry: each line is added to the run of lines its pattern matches. */
    index: {
      path: "string > 0",
      lines: type({ line: "string > 0", run: "string > 0" }).array().atLeastLength(1),
    },
    /** Commands run in order once the files are written, such as the token build. */
    after: type("string[] >= 1").array(),
  },
  "dependencies?": {
    /** The package manifest: its `dependencies` and `devDependencies` are the rows. */
    manifest: "string > 0",
    /** The authored file holding each package's plan, place and reason. */
    plan: "string > 0",
    /** Where installed packages live; each one's own manifest gives its version and licence. */
    modules: "string > 0",
    output: "string > 0",
    /** Folders and files whose imports are counted. */
    scan: "string[] >= 1",
    /** Words a package's `where` may hold instead of a path. */
    places: "string[]",
    /** Lines written above the table. */
    preamble: "string[]",
  },
});
export type Config = typeof Config.infer;

/** The authored dependency plan. The generator prints it; it decides nothing. */
export const DependencyPlan = type({
  /** Packages whose version the platform writes and may rewrite, each with the reason. */
  platformManaged: { "[string]": "string > 0" },
  packages: {
    "[string]": {
      /** What is planned for the package. The allowed words belong to the check, not to this tool. */
      plan: "string > 0",
      /** The one folder that may import it, or one of the configured words. */
      where: "string > 0",
      /** One line: why this plan. */
      reason: "string > 0",
    },
  },
});
export type DependencyPlan = typeof DependencyPlan.infer;

export class ScaffoldError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScaffoldError";
  }
}

export const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
export const camel = (name: string) =>
  name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
export const pascal = (name: string) => camel(name).replace(/^./, (c) => c.toUpperCase());
