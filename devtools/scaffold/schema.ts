// Scaffold's config shape. The config and the templates are project data, kept outside this folder.
import { type } from "arktype";

export const Root = type({
  /** A folder holding `<domain>/<feature>/` folders. */
  path: "string > 0",
  /** The module unit files import their define functions from. */
  contracts: "string > 0",
});
export type Root = typeof Root.infer;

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
