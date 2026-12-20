// `new kind <name>`: writes the authored starting files of a ColdLight kind from the project's
// templates, adds it to the library's entry, then runs the configured build so the new kind is
// in the generated recipes and on the developer screens without a hand edit.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readTemplate, render } from "./plan.ts";
import { type Config, camel, KEBAB, pascal, ScaffoldError } from "./schema.ts";

type KindConfig = NonNullable<Config["kind"]>;

/** The values a kind template may use. `{{kind}}` is the kebab-case name. */
export function kindValues(kind: string): Record<string, string> {
  return { kind, camel: camel(kind), Pascal: pascal(kind) };
}

/**
 * Adds `line` to the first contiguous run of lines matching `run`, in sorted position.
 * Returns the new text, or undefined when no line matches.
 */
export function addToRun(text: string, line: string, run: RegExp): string | undefined {
  const lines = text.split("\n");
  const first = lines.findIndex((item) => run.test(item));
  if (first < 0) return undefined;
  let last = first;
  while (last + 1 < lines.length && run.test(lines[last + 1] ?? "")) last += 1;
  let at = first;
  while (at <= last && (lines[at] ?? "") < line) at += 1;
  lines.splice(at, 0, line);
  return lines.join("\n");
}

export interface KindOptions {
  cwd: string;
  config: Config;
  kind: string;
  /** Runs one configured command. Tests replace it; the default runs it with this process's node. */
  run?: (command: readonly string[]) => void;
}

function runCommand(cwd: string) {
  return (command: readonly string[]) => {
    const [program = "", ...args] = command;
    const result = spawnSync(program === "node" ? process.execPath : program, args, {
      cwd,
      stdio: "inherit",
    });
    if (result.status !== 0)
      throw new ScaffoldError(
        `The kind's files were written, but \`${command.join(" ")}\` failed. Fix what it names and run it again.`,
      );
  };
}

/** Writes a kind's files and entry lines, then runs the configured commands. Returns paths written. */
export function scaffoldKind(options: KindOptions): string[] {
  const { cwd, config, kind } = options;
  const settings: KindConfig | undefined = config.kind;
  if (!settings) throw new ScaffoldError("The scaffold config has no `kind` section.");
  if (!KEBAB.test(kind))
    throw new ScaffoldError(
      `Expected a kind name in lowercase words joined by hyphens, got "${kind}".`,
    );
  const values = kindValues(kind);
  const targets = settings.files.map((file) => ({
    template: file.template,
    to: render(file.to, values),
  }));
  const taken = targets.filter((target) => existsSync(join(cwd, target.to)));
  if (taken.length > 0)
    throw new ScaffoldError(
      `The kind "${kind}" already has ${taken.map((target) => target.to).join(", ")}. Nothing was written.`,
    );

  // Every entry line is worked out before anything is written, so a failure leaves no half kind.
  const indexPath = join(cwd, settings.index.path);
  if (!existsSync(indexPath))
    throw new ScaffoldError(`The library entry is missing: ${settings.index.path}`);
  let index = readFileSync(indexPath, "utf8");
  for (const entry of settings.index.lines) {
    const line = render(entry.line, values);
    if (index.split("\n").includes(line))
      throw new ScaffoldError(
        `${settings.index.path} already holds "${line}". Nothing was written.`,
      );
    const next = addToRun(index, line, new RegExp(entry.run));
    if (next === undefined)
      throw new ScaffoldError(
        `${settings.index.path} has no line matching ${entry.run}, so "${line}" has nowhere to go.`,
      );
    index = next;
  }

  const texts = targets.map((target) => ({
    to: target.to,
    text: render(readTemplate(cwd, config, target.template), values),
  }));
  for (const { to, text } of texts) {
    mkdirSync(dirname(join(cwd, to)), { recursive: true });
    writeFileSync(join(cwd, to), text);
  }
  writeFileSync(indexPath, index);
  const run = options.run ?? runCommand(cwd);
  for (const command of settings.after) run(command);
  return [...texts.map((item) => item.to), settings.index.path];
}
