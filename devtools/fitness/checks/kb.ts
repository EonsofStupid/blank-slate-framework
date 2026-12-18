// Knowledge-base checks: required files, size, redirect folders, taxonomy, links, reachability, ledger.
import { spawnSync } from "node:child_process";
import { exists, isDir, type Project, read, resolveFrom, walk } from "../files.ts";
import { anchors, FIELDS, isExternal, links, pointers, tableRows } from "../markdown.ts";
import type { Finding, KbConfig } from "../schema.ts";

export interface KbResult {
  findings: Finding[];
  notChecked: string[];
}

const under = (path: string, prefixes: readonly string[]) =>
  prefixes.some((prefix) => path.startsWith(prefix));

/** A link's file part, resolved from the linking file; a folder resolves to its README. */
function targetOf(project: Project, from: string, target: string) {
  const [path = "", anchor] = target.split("#");
  const file = path ? resolveFrom(from, decodeURI(path)) : from;
  const readme = `${file}/README.md`;
  return { file: isDir(project, file) && exists(project, readme) ? readme : file, anchor };
}

function fieldsOf(text: string) {
  const match = FIELDS.exec(text.split("\n")[0] ?? "");
  return match
    ? {
        kind: match[1] ?? "",
        parent: match[2] ?? "",
        owner: match[3] ?? "",
        status: match[4] ?? "",
      }
    : undefined;
}

function countedText(text: string, outside: readonly [string, string] | undefined) {
  if (!outside) return text;
  const begin = text.indexOf(outside[0]);
  const end = text.indexOf(outside[1]);
  if (begin < 0 || end < begin) return text;
  return text.slice(0, begin) + text.slice(end + outside[1].length);
}

/** What the last commit holds for a file: its text, "new" when it has none, "no-git" when unknown. */
export type Committed = (path: string) => { text: string } | "new" | "no-git";

/** Reads the last commit with git. */
export const gitCommitted =
  (project: Project): Committed =>
  (path) => {
    const git = (...args: string[]) =>
      spawnSync("git", args, { cwd: project.cwd, encoding: "utf8" });
    const inside = git("rev-parse", "--is-inside-work-tree");
    if (inside.error || inside.status !== 0) return "no-git";
    const shown = git("show", `HEAD:./${path}`);
    return shown.status === 0 ? { text: shown.stdout } : "new";
  };

export function checkKb(
  project: Project,
  config: KbConfig,
  committed: Committed = gitCommitted(project),
): KbResult {
  const findings: Finding[] = [];
  const notChecked: string[] = [];
  const add = (ruleId: string, file: string, line: number, message: string) =>
    findings.push({ ruleId, file, line, message });

  const governed = walk(project, (path) => path.endsWith(".md") && !under(path, config.exclude));
  const texts = new Map(governed.map((file) => [file, read(project, file)]));

  for (const file of config.required) {
    if (!exists(project, file))
      add("kb/required-file", file, 1, `Required file ${file} is missing.`);
  }

  for (const [file, text] of texts) {
    const rule = config.sizes.find((entry) => new RegExp(entry.match).test(file));
    if (!rule || rule.exempt) continue;
    const counted = countedText(text, rule.outside).replace(/\n+$/, "");
    const lines = counted === "" ? 0 : counted.split("\n").length;
    const bytes = Buffer.byteLength(counted, "utf8");
    if (rule.minLines !== undefined && lines < rule.minLines)
      add("kb/size", file, 1, `${file} has ${lines} lines; the minimum is ${rule.minLines}.`);
    if (rule.maxLines !== undefined && lines > rule.maxLines)
      add(
        "kb/size",
        file,
        rule.maxLines + 1,
        `${file} has ${lines} lines; the cap is ${rule.maxLines}.`,
      );
    if (rule.maxBytes !== undefined && bytes > rule.maxBytes)
      add("kb/size", file, 1, `${file} is ${bytes} bytes; the cap is ${rule.maxBytes}.`);
  }

  if (config.redirects) {
    const { roots, marker } = config.redirects;
    for (const file of walk(project, (path) => under(path, roots))) {
      if (file.endsWith(".md") && read(project, file).split("\n")[0] === marker) continue;
      add(
        "kb/redirect-only",
        file,
        1,
        `${file} is not a generated redirect stub. ${roots.join(", ")} holds only stubs for paths that moved.`,
      );
    }
  }

  const { taxonomy } = config;
  for (const [file, text] of texts) {
    if (!file.startsWith(taxonomy.under)) continue;
    const fields = fieldsOf(text);
    if (!fields) {
      add("kb/taxonomy", file, 1, `${file} does not open with its kind, parent, owner and status.`);
      continue;
    }
    const known: [string, string, readonly string[]][] = [
      ["kind", fields.kind, taxonomy.kinds],
      ["owner", fields.owner, taxonomy.owners],
      ["status", fields.status, taxonomy.statuses],
    ];
    for (const [name, value, allowed] of known) {
      if (!allowed.includes(value))
        add("kb/taxonomy", file, 1, `${file} has unknown ${name} "${value}".`);
    }
    if (!exists(project, resolveFrom(file, fields.parent)))
      add("kb/taxonomy", file, 1, `${file} names a parent that does not exist: ${fields.parent}.`);
  }

  const edges = new Map<string, Set<string>>();
  for (const [file, text] of texts) {
    const out = new Set<string>();
    edges.set(file, out);
    for (const link of links(text)) {
      if (isExternal(link.target)) continue;
      const target = targetOf(project, file, link.target);
      if (target.file.startsWith("..") || !exists(project, target.file)) {
        add("kb/link", file, link.line, `Link target does not exist: ${link.target}`);
        continue;
      }
      if (target.anchor && target.file.endsWith(".md")) {
        const text2 = texts.get(target.file) ?? read(project, target.file);
        if (!anchors(text2).has(target.anchor))
          add("kb/link", file, link.line, `No heading "#${target.anchor}" in ${target.file}.`);
      }
      if (texts.has(target.file)) out.add(target.file);
    }
    if (under(file, config.historical)) continue;
    for (const pointer of pointers(text)) {
      if (exists(project, pointer.target) || exists(project, resolveFrom(file, pointer.target)))
        continue;
      add(
        "kb/link",
        file,
        pointer.line,
        `Pointer to a file that does not exist: ${pointer.target}`,
      );
    }
  }

  const hops = new Map<string, number>([[config.root, 0]]);
  const queue = [config.root];
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    for (const next of edges.get(file) ?? []) {
      if (hops.has(next)) continue;
      hops.set(next, (hops.get(file) ?? 0) + 1);
      queue.push(next);
    }
  }
  for (const file of texts.keys()) {
    const distance = hops.get(file);
    if (distance === undefined)
      add(
        "kb/reachable",
        file,
        1,
        `${file} cannot be reached from ${config.root} by following links.`,
      );
    else if (distance > config.maxHops)
      add(
        "kb/reachable",
        file,
        1,
        `${file} is ${distance} hops from ${config.root}; the limit is ${config.maxHops}.`,
      );
  }

  const { ledger } = config;
  const months = [...texts.keys()].filter((file) =>
    new RegExp(`^${ledger.dir.replace(/[.]/g, "\\.")}/\\d{4}-\\d{2}\\.md$`).test(file),
  );
  const recorded = new Set<string>();
  for (const file of months) {
    const month = file.slice(ledger.dir.length + 1, -3);
    const rows = tableRows(texts.get(file) ?? "");
    let previous = "";
    for (const row of rows) {
      const [date = "", kind = "", what = "", owner = "", supersedes = ""] = row.cells;
      const bad = (message: string) => add("kb/ledger", file, row.line, message);
      if (row.cells.length !== 5) {
        bad(
          `A ledger row has ${row.cells.length} cells; it needs date, kind, what changed, owner, supersedes.`,
        );
        continue;
      }
      const real =
        /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`));
      if (!real) bad(`"${date}" is not a date written YYYY-MM-DD.`);
      else if (!date.startsWith(month)) bad(`${date} does not belong in the ${month} file.`);
      else if (date < previous) bad(`${date} comes after ${previous}; rows are in date order.`);
      if (real) previous = date;
      if (!ledger.kinds.includes(kind)) bad(`Unknown ledger kind "${kind}".`);
      if (!what) bad("A ledger row does not say what changed.");
      if (!supersedes) bad('A ledger row leaves "supersedes" empty; write none.');
      const target = links(owner)[0];
      if (!target) bad("A ledger row's owner is not a link to a file.");
      else if (kind === "decision") recorded.add(targetOf(project, file, target.target).file);
    }
    const before = committed(file);
    if (before === "no-git") {
      notChecked.push(`kb/ledger: append-only was not checked for ${file} (git is not available).`);
    } else if (before !== "new") {
      const now = rows.map((row) => row.cells.join("|"));
      const then = tableRows(before.text).map((row) => row.cells.join("|"));
      const changed = then.findIndex((cells, index) => cells !== now[index]);
      if (changed >= 0)
        add(
          "kb/ledger",
          file,
          rows[changed]?.line ?? 1,
          "A ledger row that was already committed has been changed or removed. Rows are append-only.",
        );
    }
  }
  for (const [file, text] of texts) {
    if (!new RegExp(`^${ledger.decisions.replace(/[.]/g, "\\.")}/\\d{4}-[^/]+\\.md$`).test(file))
      continue;
    if (fieldsOf(text)?.status === ledger.acceptedStatus && !recorded.has(file))
      add(
        "kb/ledger",
        file,
        1,
        `${file} is marked ${ledger.acceptedStatus} but no ledger row of kind decision links to it.`,
      );
  }

  return { findings, notChecked };
}
