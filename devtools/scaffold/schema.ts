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

export const UnitFile = type({
  /** Template for one file, inside the templates folder. */
  template: "string > 0",
  /** Where it is written, from the project root. `{name}` is the unit's name. */
  to: "string > 0",
});

export const Library = type({
  /** A folder of layers; each layer holds one folder per unit. */
  root: "string > 0",
  layers: type({
    path: "string > 0",
    /** The define function whose results the layer's index collects into `UNITS`. */
    "units?": "string > 0",
  })
    .array()
    .atLeastLength(1),
  /** What `new-unit <type> <name>` writes, by type. */
  new: {
    "[string]": {
      files: UnitFile.array().atLeastLength(1),
      /** Commands run once the files are written, before `gen`. */
      "after?": "string[][]",
    },
  },
});
export type Library = typeof Library.infer;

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
  "library?": Library,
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
});
export type Config = typeof Config.infer;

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
