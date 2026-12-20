import { defineUtil } from "@/core/contracts";
import { type PackageRow, REGISTER_HEADINGS } from "./schema";

/** A markdown cell as plain text: links keep their words, code marks are dropped. */
const plain = (cell: string) =>
  cell
    .trim()
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`/g, "");

const cellsOf = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|");

/**
 * The register's table as rows. Reads the first markdown table whose heading row names every
 * column the tab shows, so a reordered or widened register still reads.
 */
export const parseRegister = defineUtil({
  name: "parseRegister",
  fn: (markdown: string): PackageRow[] => {
    const lines = markdown.split("\n").filter((line) => line.trim().startsWith("|"));
    const head = lines.findIndex((line) => {
      const names = cellsOf(line).map(plain);
      return Object.values(REGISTER_HEADINGS).every((name) => names.includes(name));
    });
    if (head < 0) return [];
    const names = cellsOf(lines[head] ?? "").map(plain);
    const at = (cells: string[], heading: string) => plain(cells[names.indexOf(heading)] ?? "");
    return lines.slice(head + 2).flatMap((line) => {
      const cells = cellsOf(line);
      const name = at(cells, REGISTER_HEADINGS.package);
      if (!name) return [];
      return [
        {
          id: name,
          cells: {
            package: name,
            kind: at(cells, REGISTER_HEADINGS.kind),
            installed: at(cells, REGISTER_HEADINGS.installed),
            licence: at(cells, REGISTER_HEADINGS.licence),
            where: at(cells, REGISTER_HEADINGS.where),
            files: at(cells, REGISTER_HEADINGS.files),
            plan: at(cells, REGISTER_HEADINGS.plan),
          },
        },
      ];
    });
  },
  examples: [
    {
      args: [
        [
          "# Dependencies",
          "",
          "| Package | Kind | Listed as | Installed | Licence | May be imported in | Files | Plan | Why |",
          "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
          "| `jotai` | runtime | 3.1.0 | 3.1.0 | MIT | [`src/adapters/state/`](../../src/adapters/state/) | 1 | keep | Atoms. |",
        ].join("\n"),
      ],
      returns: [
        {
          id: "jotai",
          cells: {
            package: "jotai",
            kind: "runtime",
            installed: "3.1.0",
            licence: "MIT",
            where: "src/adapters/state/",
            files: "1",
            plan: "keep",
          },
        },
      ],
    },
    { args: ["No table here."], returns: [] },
  ],
});
