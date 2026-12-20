import { type } from "arktype";

/** One package of the register, as a table row. */
export const PackageRow = type({
  id: "string > 0",
  cells: {
    package: "string > 0",
    kind: "string",
    installed: "string",
    licence: "string",
    where: "string",
    files: "string",
    plan: "string",
  },
});
export type PackageRow = typeof PackageRow.infer;

/** The columns the tab shows, in order. */
export const PACKAGE_COLUMNS = [
  { id: "package", label: "Package" },
  { id: "kind", label: "Kind" },
  { id: "installed", label: "Installed" },
  { id: "licence", label: "Licence" },
  { id: "where", label: "May be imported in" },
  { id: "files", label: "Files" },
  { id: "plan", label: "Plan" },
];

/** The register's own column headings, as the generator writes them. */
export const REGISTER_HEADINGS = {
  package: "Package",
  kind: "Kind",
  installed: "Installed",
  licence: "Licence",
  where: "May be imported in",
  files: "Files",
  plan: "Plan",
} as const;
