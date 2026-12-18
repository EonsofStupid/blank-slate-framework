// A throwaway project with a small, valid knowledge base, checked under the real limits in
// fitness.config.json. Tests break one thing in it and assert which rule fires.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { type Config, runFitness } from "../../../devtools/fitness";

export const fields = (kind: string, parent: string, status = "guidance", owner = "project") =>
  `<!-- kind: ${kind} | parent: ${parent} | owner: ${owner} | status: ${status} -->\n\n`;

/** Body text long enough to clear the 15-line minimum. */
export const filler = (count = 16) =>
  Array.from({ length: count }, (_, index) => `Line ${index + 1} of real content.`).join("\n\n");

export const LEDGER_HEAD =
  "# Ledger: 2026-12\n\n| Date | Kind | What changed | Owner | Supersedes |\n| --- | --- | --- | --- | --- |\n";
export const DECISION_ROW =
  "| 2026-12-01 | decision | First decision. | [0001](../decisions/0001-first.md) | none |\n";

export const VALID: Record<string, string> = {
  "AGENTS.md": `# Rules\n\nStart at [the map](.ai/MAP.md). People start at [the readme](README.md).\n\n${filler()}\n`,
  "README.md": `# Project\n\n${filler()}\n`,
  ".ai/MAP.md": `${fields("orientation", "../AGENTS.md")}# Map\n\n- [philosophy](PHILOSOPHY.md)\n- [architecture](specs/architecture.md)\n- [lexicon](lexicon/)\n- [decisions](decisions/README.md)\n- [ledger](ledger/README.md)\n- [open](parking-lot.md)\n\n${filler()}\n`,
  ".ai/PHILOSOPHY.md": `${fields("principles", "MAP.md")}# Philosophy\n\n${filler()}\n`,
  ".ai/specs/architecture.md": `${fields("spec", "../MAP.md")}# Architecture\n\n## Layers\n\n${filler()}\n`,
  ".ai/lexicon/README.md": `${fields("lexicon", "../MAP.md")}# Lexicon\n\n${filler()}\n`,
  ".ai/parking-lot.md": `${fields("open", "MAP.md", "open")}# Parking lot\n\nNothing.\n`,
  ".ai/decisions/README.md": `${fields("decision", "../MAP.md", "accepted")}# Decisions\n\n- [0001](0001-first.md)\n`,
  ".ai/decisions/0001-first.md": `${fields("decision", "README.md", "accepted", "owner")}# 0001: First\n\nDecided.\n`,
  ".ai/ledger/README.md": `${fields("ledger", "../MAP.md")}# Ledger\n\n- [2026-12](2026-12.md)\n`,
  ".ai/ledger/2026-12.md": `${fields("ledger", "README.md", "record")}${LEDGER_HEAD}${DECISION_ROW}`,
};

const real = JSON.parse(readFileSync("fitness.config.json", "utf8")) as Config;
const roots: string[] = [];

export function kbProject(changes: Record<string, string | null> = {}) {
  const root = mkdtempSync(join(tmpdir(), "fitness-kb-"));
  roots.push(root);
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const remove = (path: string) => rmSync(join(root, path), { force: true });
  const config: Config = {
    ignore: real.ignore,
    kb: { ...real.kb, required: real.kb.required.filter((file) => file in VALID) },
  };
  write("fitness.config.json", JSON.stringify(config));
  for (const [path, text] of Object.entries({ ...VALID, ...changes })) {
    if (text !== null) write(path, text);
  }
  /** What the "last commit" holds; null means git is not available. */
  let committed: Record<string, string> | null = null;
  const run = () =>
    runFitness({
      cwd: root,
      committed: (path) => {
        if (committed === null) return "no-git";
        const text = committed[path];
        return text === undefined ? "new" : { text };
      },
    });
  const commit = (files: Record<string, string>) => {
    committed = files;
  };
  return {
    root,
    write,
    remove,
    run,
    commit,
    /** `rule file` for every finding, so a test can assert exactly what fired and where. */
    fired: () => run().findings.map((finding) => `${finding.ruleId} ${finding.file}`),
  };
}

export function cleanKbProjects() {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
}
