// @vitest-environment node
// Proves each knowledge-base rule against real files under the project's real limits: a valid
// knowledge base passes, and breaking one thing makes exactly the matching rule fire. The last
// tests run the real tool through BeBop and on this repository.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import { runFitness } from "../../../devtools/fitness";
import {
  cleanKbProjects,
  DECISION_ROW,
  fields,
  filler,
  kbProject,
  LEDGER_HEAD,
  VALID,
} from "./kb-project";

afterEach(cleanKbProjects);

const LEDGER = ".ai/ledger/2026-12.md";
const ledger = (...rows: string[]) =>
  `${fields("ledger", "README.md", "record")}${LEDGER_HEAD}${rows.join("")}`;

describe("fitness: a valid knowledge base", () => {
  it("passes, and says append-only was not checked where there is no git history", () => {
    const result = kbProject().run();
    expect(result.findings).toEqual([]);
    expect(result.notChecked).toEqual([
      `kb/ledger: append-only was not checked for ${LEDGER} (git is not available).`,
    ]);
  });
});

describe("fitness: kb/required-file", () => {
  it("fires for a missing required file", () => {
    const fired = kbProject({ ".ai/PHILOSOPHY.md": null }).fired();
    expect(fired).toContain("kb/required-file .ai/PHILOSOPHY.md");
    // The map's link to it is now dead as well.
    expect(fired).toContain("kb/link .ai/MAP.md");
  });
});

describe("fitness: kb/size", () => {
  it("fires over the line cap, under the minimum and over the byte cap", () => {
    const long = `${fields("spec", "../MAP.md")}# Architecture\n\n${"x\n".repeat(176)}`;
    expect(kbProject({ ".ai/specs/architecture.md": long }).fired()).toEqual([
      "kb/size .ai/specs/architecture.md",
    ]);

    const short = `${fields("principles", "MAP.md")}# Philosophy\n\nToo short.\n`;
    const result = kbProject({ ".ai/PHILOSOPHY.md": short }).run();
    expect(result.findings.map((finding) => finding.message)).toEqual([
      ".ai/PHILOSOPHY.md has 5 lines; the minimum is 15.",
    ]);

    const wide = `${fields("principles", "MAP.md")}# Philosophy\n\n${filler()}\n\n${"w".repeat(8200)}\n`;
    expect(kbProject({ ".ai/PHILOSOPHY.md": wide }).fired()).toEqual(["kb/size .ai/PHILOSOPHY.md"]);
  });

  it("does not pad-check nested files, but caps a nested AGENTS.md at 60 lines", () => {
    const linked = { "README.md": `# Project\n\n[tool](tool/AGENTS.md)\n\n${filler()}\n` };
    expect(kbProject({ ...linked, "tool/AGENTS.md": "# Tool\n\nOne rule.\n" }).fired()).toEqual([]);
    expect(
      kbProject({ ...linked, "tool/AGENTS.md": `# Tool\n\n${"- rule\n".repeat(60)}` }).fired(),
    ).toEqual(["kb/size tool/AGENTS.md"]);
  });

  it("does not count Lovable's block in the root AGENTS.md", () => {
    const block = `<!-- LOVABLE:BEGIN -->\n${"managed line\n".repeat(400)}<!-- LOVABLE:END -->\n\n`;
    expect(kbProject({ "AGENTS.md": block + VALID["AGENTS.md"] }).fired()).toEqual([]);
    expect(
      kbProject({ "AGENTS.md": `${VALID["AGENTS.md"]}${"own line\n".repeat(400)}` }).fired(),
    ).toEqual(["kb/size AGENTS.md"]);
  });
});

describe("fitness: kb/taxonomy", () => {
  it("fires for missing fields, an unknown kind and a parent that does not exist", () => {
    const body = `# Lexicon\n\n${filler()}\n`;
    const path = ".ai/lexicon/README.md";
    expect(kbProject({ [path]: body }).fired()).toEqual([`kb/taxonomy ${path}`]);
    expect(kbProject({ [path]: fields("essay", "../MAP.md") + body }).fired()).toEqual([
      `kb/taxonomy ${path}`,
    ]);
    expect(kbProject({ [path]: fields("lexicon", "../NOPE.md") + body }).fired()).toEqual([
      `kb/taxonomy ${path}`,
    ]);
  });

  it("leaves files outside .ai/ without fields alone", () => {
    expect(kbProject().fired()).not.toContain("kb/taxonomy README.md");
  });
});

describe("fitness: kb/link", () => {
  const readme = (extra: string) => ({ "README.md": `# Project\n\n${extra}\n\n${filler()}\n` });

  it("fires for a dead link, a dead heading and a dead pointer, with the line", () => {
    const dead = kbProject(readme("See [gone](.ai/specs/gone.md).")).run().findings;
    expect(dead).toEqual([
      {
        ruleId: "kb/link",
        file: "README.md",
        line: 3,
        message: "Link target does not exist: .ai/specs/gone.md",
      },
    ]);
    expect(kbProject(readme("See [x](.ai/specs/architecture.md#nope).")).fired()).toEqual([
      "kb/link README.md",
    ]);
    expect(kbProject(readme("See `.ai/specs/gone.md`.")).fired()).toEqual(["kb/link README.md"]);
  });

  it("accepts a live heading, an external link, and anything inside a code block", () => {
    const ok = [
      "See [layers](.ai/specs/architecture.md#layers) and [site](https://example.com/x.md).",
      "",
      "```text",
      "[gone](gone.md) `gone.md`",
      "```",
    ].join("\n");
    expect(kbProject(readme(ok)).fired()).toEqual([]);
  });

  it("lets history mention an old path in backticks, but not link to it", () => {
    const path = ".ai/decisions/0001-first.md";
    const head = `${fields("decision", "README.md", "accepted", "owner")}# 0001: First\n\n`;
    expect(kbProject({ [path]: `${head}Was in \`docs/old.md\`.\n` }).fired()).toEqual([]);
    expect(kbProject({ [path]: `${head}Was in [old](../../docs/old.md).\n` }).fired()).toEqual([
      `kb/link ${path}`,
    ]);
  });
});

describe("fitness: kb/reachable", () => {
  it("fires for a file nothing links to", () => {
    const orphan = `${fields("spec", "../MAP.md")}# Orphan\n\n${filler()}\n`;
    expect(kbProject({ ".ai/specs/orphan.md": orphan }).fired()).toEqual([
      "kb/reachable .ai/specs/orphan.md",
    ]);
  });

  it("fires for a file four hops from the root and passes it at three", () => {
    const deep = `${fields("spec", "architecture.md")}# Deep\n\n${filler()}\n`;
    const viaArchitecture = {
      ".ai/specs/architecture.md": `${VALID[".ai/specs/architecture.md"]}\n[next](middle.md)\n`,
      ".ai/specs/middle.md": `${fields("spec", "architecture.md")}# Middle\n\n[deep](deep.md)\n\n${filler()}\n`,
      ".ai/specs/deep.md": deep,
    };
    const result = kbProject(viaArchitecture).run();
    expect(result.findings.map((finding) => finding.message)).toEqual([
      ".ai/specs/deep.md is 4 hops from AGENTS.md; the limit is 3.",
    ]);
    // Linked from the map instead, the same file is two hops away.
    const closer = {
      ...viaArchitecture,
      ".ai/MAP.md": `${VALID[".ai/MAP.md"]}\n[deep](specs/deep.md)\n`,
    };
    expect(kbProject(closer).fired()).toEqual([]);
  });
});

describe("fitness: kb/redirect-only", () => {
  const MARKER = "<!-- Generated by `bun run gen`. Do not edit by hand. -->";
  const linked = (path: string) => ({
    "README.md": `# Project\n\n[old path](${path})\n\n${filler()}\n`,
  });

  it("passes a generated stub that leads to a real file", () => {
    const stub = `${MARKER}\n\n# Moved\n\nNow at [philosophy](../.ai/PHILOSOPHY.md).\n`;
    expect(kbProject({ ...linked("docs/old.md"), "docs/old.md": stub }).fired()).toEqual([]);
  });

  it("fires for a hand-written file, and for a file that is not markdown", () => {
    expect(kbProject({ ...linked("docs/notes.md"), "docs/notes.md": "# Notes\n" }).fired()).toEqual(
      ["kb/redirect-only docs/notes.md"],
    );
    const late = `# Notes\n\n${MARKER}\n`;
    expect(kbProject({ ...linked("docs/late.md"), "docs/late.md": late }).fired()).toEqual([
      "kb/redirect-only docs/late.md",
    ]);
    expect(kbProject({ "docs/data/export.json": "{}" }).fired()).toEqual([
      "kb/redirect-only docs/data/export.json",
    ]);
  });

  it("fires kb/link for a stub whose new home does not exist", () => {
    const dead = `${MARKER}\n\n# Moved\n\nNow at [gone](../.ai/specs/gone.md).\n`;
    expect(kbProject({ ...linked("docs/old.md"), "docs/old.md": dead }).fired()).toEqual([
      "kb/link docs/old.md",
    ]);
  });

  it("leaves the same file alone anywhere else", () => {
    expect(
      kbProject({ ...linked("notes/notes.md"), "notes/notes.md": "# Notes\n" }).fired(),
    ).toEqual([]);
  });
});

describe("fitness: the Instructions text", () => {
  const path = ".ai/reference/instructions.md";
  const map = {
    ".ai/MAP.md": `${VALID[".ai/MAP.md"]}\n[instructions](reference/instructions.md)\n`,
  };
  const text = (size: number) =>
    `${fields("reference", "../MAP.md", "generated", "generated")}# Instructions text\n\n${"x".repeat(size)}\n`;

  it("passes a short text with no minimum, and fires past 10,000 characters", () => {
    expect(kbProject({ ...map, [path]: text(200) }).fired()).toEqual([]);
    expect(kbProject({ ...map, [path]: text(9_000) }).fired()).toEqual([]);
    const result = kbProject({ ...map, [path]: text(10_000) }).run();
    expect(result.findings.map((finding) => `${finding.ruleId} ${finding.file}`)).toEqual([
      `kb/size ${path}`,
    ]);
    expect(result.findings[0]?.message).toMatch(/the cap is 10000\.$/);
  });
});

describe("fitness: kb/ledger", () => {
  const row = (date: string, kind = "rule", owner = "[map](../MAP.md)") =>
    `| ${date} | ${kind} | Something changed. | ${owner} | none |\n`;

  it.each([
    ["a date that is not a date", row("2026-12-40")],
    ["a date from another month", row("2026-11-30")],
    ["a date earlier than the row above", row("2026-12-09") + row("2026-12-02")],
    ["an unknown kind", row("2026-12-02", "gossip")],
    ["an owner that is not a link", row("2026-12-02", "rule", "the map")],
    ["a missing cell", "| 2026-12-02 | rule | Something changed. | [map](../MAP.md) |\n"],
  ])("fires for %s", (_label, rows) => {
    expect(kbProject({ [LEDGER]: ledger(DECISION_ROW, rows) }).fired()).toEqual([
      `kb/ledger ${LEDGER}`,
    ]);
  });

  it("accepts well-formed rows in date order", () => {
    const rows = ledger(
      DECISION_ROW,
      row("2026-12-02"),
      row("2026-12-02", "schema"),
      row("2026-12-31"),
    );
    expect(kbProject({ [LEDGER]: rows }).fired()).toEqual([]);
  });

  it("fires for an accepted decision with no ledger row", () => {
    expect(kbProject({ [LEDGER]: ledger(row("2026-12-02")) }).fired()).toEqual([
      "kb/ledger .ai/decisions/0001-first.md",
    ]);
  });

  it("checks append-only against the last commit: adding passes, changing or removing fires", () => {
    const p = kbProject({ [LEDGER]: ledger(DECISION_ROW, row("2026-12-02")) });
    p.commit({ [LEDGER]: ledger(DECISION_ROW, row("2026-12-02")) });
    expect(p.run()).toEqual({ findings: [], notChecked: [] });

    p.write(LEDGER, ledger(DECISION_ROW, row("2026-12-02"), row("2026-12-03")));
    expect(p.run()).toEqual({ findings: [], notChecked: [] });

    // Re-aligned by a formatter: the same cells with different padding is not a change.
    p.write(LEDGER, ledger((DECISION_ROW + row("2026-12-02")).replace(/ \| /g, "   |   ")));
    expect(p.fired()).toEqual([]);

    p.write(LEDGER, ledger(DECISION_ROW, row("2026-12-02").replace("Something", "Nothing")));
    expect(p.run().findings).toEqual([
      {
        ruleId: "kb/ledger",
        file: LEDGER,
        line: 8,
        message:
          "A ledger row that was already committed has been changed or removed. Rows are append-only.",
      },
    ]);

    p.write(LEDGER, ledger(DECISION_ROW));
    expect(p.fired()).toEqual([`kb/ledger ${LEDGER}`]);
  });
});

describe("fitness through BeBop", () => {
  it("fails the run with the registry's remediation for a dead link", () => {
    const p = kbProject({ "README.md": `# Project\n\nSee [gone](gone.md).\n\n${filler()}\n` });
    writeFileSync(
      join(p.root, "bebop.config.json"),
      JSON.stringify({
        registry: resolve("devtools/rules/registry.json"),
        log: "log/events.jsonl",
        sources: [
          {
            tool: "fitness",
            format: "sarif",
            command: ["node", resolve("devtools/fitness/cli.ts"), "--sarif"],
          },
        ],
      }),
    );
    const result = runBebop({ cwd: p.root });
    const registry = JSON.parse(readFileSync("devtools/rules/registry.json", "utf8")) as {
      rules: { id: string; remediation: string }[];
    };
    const remediation = registry.rules.find((rule) => rule.id === "kb/link")?.remediation ?? "";

    expect(result.ok).toBe(false);
    expect(result.failures).toEqual([]);
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["kb/link"]);
    expect(result.xml).toContain('<finding tool="fitness" rule="kb/link"');
    expect(result.xml).toContain('registered="true"');
    expect(result.xml).toContain('<location file="README.md" line="3"');
    expect(remediation.length).toBeGreaterThan(20);
    expect(result.xml).toContain(`<remediation>${remediation}</remediation>`);

    p.write("README.md", VALID["README.md"] ?? "");
    expect(runBebop({ cwd: p.root }).ok).toBe(true);
  });

  it("is a tool failure, never a pass, when the config is broken", () => {
    const p = kbProject();
    p.write("fitness.config.json", "{}");
    writeFileSync(
      join(p.root, "bebop.config.json"),
      JSON.stringify({
        registry: resolve("devtools/rules/registry.json"),
        log: "log/events.jsonl",
        sources: [
          {
            tool: "fitness",
            format: "sarif",
            command: ["node", resolve("devtools/fitness/cli.ts"), "--sarif"],
          },
        ],
      }),
    );
    const result = runBebop({ cwd: p.root });
    expect(result.ok).toBe(false);
    expect(result.failures.map((failure) => failure.tool)).toEqual(["fitness"]);
  });
});

describe("fitness: this repository", () => {
  it("has a knowledge base with no findings, checked against real git history", () => {
    expect(runFitness({ cwd: process.cwd() })).toEqual({ findings: [], notChecked: [] });
  });

  it("governs the files the plan requires", () => {
    const config = JSON.parse(readFileSync("fitness.config.json", "utf8")) as {
      kb: { required: string[]; maxHops: number };
    };
    expect(config.kb.maxHops).toBe(3);
    expect(config.kb.required).toEqual(
      expect.arrayContaining(["AGENTS.md", "README.md", ".ai/MAP.md", ".ai/PHILOSOPHY.md"]),
    );
  });
});
