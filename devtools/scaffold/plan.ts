// Works out what every generated file should contain. Reads the file system, writes nothing.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { type Config, camel, pascal, type Root, ScaffoldError } from "./schema.ts";

export interface Plan {
  /** Path from the project root to the exact text the file must hold. */
  files: Map<string, string>;
  /** Generated-slot files that exist but should not. */
  stale: string[];
  notChecked: string[];
}

const isDir = (path: string) => existsSync(path) && statSync(path).isDirectory();
const dirs = (cwd: string, path: string) =>
  isDir(join(cwd, path))
    ? readdirSync(join(cwd, path))
        .filter((name) => isDir(join(cwd, path, name)))
        .sort()
    : [];

/** Files in a feature that match the configured patterns, in pattern order then by name. */
function matching(cwd: string, featurePath: string, feature: string, patterns: readonly string[]) {
  const found: string[] = [];
  for (const pattern of patterns) {
    const [folder, name = ""] = pattern.includes("/") ? pattern.split("/") : ["", pattern];
    const wanted = new RegExp(
      `^${name.replace("{feature}", feature).replace(/[.]/g, "\\.").replace(/\*/g, ".+")}$`,
    );
    const dir = join(cwd, featurePath, folder ?? "");
    if (!isDir(dir)) continue;
    for (const file of readdirSync(dir).sort()) {
      if (wanted.test(file) && !isDir(join(dir, file)))
        found.push(`./${folder ? `${folder}/` : ""}${file.replace(/\.tsx?$/, "")}`);
    }
  }
  return found;
}

export function render(template: string, values: Record<string, string>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new ScaffoldError(`Template uses unknown value {{${key}}}`);
    return value;
  });
}

export function readTemplate(cwd: string, config: Config, name: string) {
  const path = join(cwd, config.templates, name);
  if (!existsSync(path))
    throw new ScaffoldError(`Template is missing: ${config.templates}/${name}`);
  return readFileSync(path, "utf8");
}

function planRoot(cwd: string, config: Config, root: Root, plan: Plan) {
  const code = `// ${config.header}\n`;
  const slot = (path: string, text: string | undefined) => {
    if (text !== undefined) plan.files.set(path, text);
    else if (existsSync(join(cwd, path))) plan.stale.push(path);
  };
  const index: string[] = [];
  const client: [string, string, string][] = [];
  const server: [string, string, string][] = [];

  for (const domain of dirs(cwd, root.path)) {
    const domainPath = `${root.path}/${domain}`;
    const features = dirs(cwd, domainPath);
    const withServer: string[] = [];
    index.push(`- [${domain}](${domain}/README.md) ([local rules](${domain}/AGENTS.md))`);
    for (const feature of features) {
      const featurePath = `${domainPath}/${feature}`;
      const exportsOf = (files: string[]) =>
        code + files.map((file) => `export * from "${file}";\n`).join("");
      slot(
        `${featurePath}/index.ts`,
        exportsOf(matching(cwd, featurePath, feature, config.feature.client)),
      );
      const serverFiles = matching(cwd, featurePath, feature, config.feature.server);
      slot(
        `${featurePath}/index.server.ts`,
        serverFiles.length ? exportsOf(serverFiles) : undefined,
      );
      const alias = camel(domain) + pascal(feature);
      const key = `${domain}/${feature}`;
      client.push([key, alias, `./${key}`]);
      if (serverFiles.length) {
        withServer.push(feature);
        server.push([key, alias, `./${key}/index.server`]);
      }
      const manifest = join(cwd, featurePath, "feature.ts");
      const summary = existsSync(manifest)
        ? /summary:\s*"([^"]*)"/.exec(readFileSync(manifest, "utf8"))?.[1]
        : undefined;
      index.push(`  - [${feature}](${key}/README.md)${summary ? `: ${summary}` : ""}`);
    }
    slot(
      `${domainPath}/index.ts`,
      code +
        features.map((feature) => `export * as ${camel(feature)} from "./${feature}";\n`).join("") +
        (features.length ? "" : "export {};\n"),
    );
    slot(
      `${domainPath}/index.server.ts`,
      withServer.length
        ? code +
            withServer
              .map((feature) => `export * as ${camel(feature)} from "./${feature}/index.server";\n`)
              .join("")
        : undefined,
    );
  }

  const registry = (entries: [string, string, string][], doc: string) =>
    code +
    entries.map(([, alias, from]) => `import * as ${alias} from "${from}";\n`).join("") +
    `\n/** ${doc} */\nexport const registry = {` +
    entries.map(([key, alias]) => `\n  "${key}": ${alias},`).join("") +
    `${entries.length ? "\n" : ""}} as const;\n`;
  plan.files.set(
    `${root.path}/registry.gen.ts`,
    registry(
      client,
      'Every feature, keyed "<domain>/<feature>": its manifest and the units safe to import anywhere.',
    ),
  );
  plan.files.set(
    `${root.path}/registry.gen.server.ts`,
    registry(
      server,
      'Server-only units of every feature that has them, keyed "<domain>/<feature>".',
    ),
  );
  plan.files.set(
    `${root.path}/README.md`,
    render(readTemplate(cwd, config, "root/README.md.tpl"), {
      header: config.header,
      root: root.path,
      index: index.length ? index.join("\n") : "No domain exists yet.",
    }),
  );
}

/** A unit library: each unit folder exports through its index, and each layer through its own. */
function planLibrary(cwd: string, config: Config, plan: Plan) {
  const library = config.library;
  if (!library) return;
  const code = `// ${config.header}\n`;
  for (const layer of library.layers) {
    const layerPath = `${library.root}/${layer.path}`;
    if (!isDir(join(cwd, layerPath)))
      throw new ScaffoldError(`Library layer does not exist: ${layerPath}`);
    const units = dirs(cwd, layerPath);
    const collected: [string, string][] = [];
    for (const unit of units) {
      const source = ["tsx", "ts"]
        .map((ending) => `${layerPath}/${unit}/${unit}.${ending}`)
        .find((path) => existsSync(join(cwd, path)));
      plan.files.set(
        `${layerPath}/${unit}/index.ts`,
        code + (source ? `export * from "./${unit}";\n` : "export {};\n"),
      );
      if (!source || !layer.units) continue;
      const made = new RegExp(`export const\\s+(\\w+)\\s*=\\s*${layer.units}\\s*[<(]`, "g");
      for (const match of readFileSync(join(cwd, source), "utf8").matchAll(made))
        collected.push([match[1] ?? "", unit]);
    }
    const names = collected.map(([name]) => name).sort();
    plan.files.set(
      `${layerPath}/index.ts`,
      code +
        collected.map(([name, unit]) => `import { ${name} } from "./${unit}";\n`).join("") +
        (collected.length ? "\n" : "") +
        units.map((unit) => `export * from "./${unit}";\n`).join("") +
        (units.length ? "" : "export {};\n") +
        (layer.units
          ? `\n/** Every unit in this folder, for the contract suite and the screens that draw examples. */\nexport const UNITS = {${names.map((name) => `\n  ${name},`).join("")}${names.length ? "\n" : ""}};\n`
          : ""),
    );
  }
}

const filesUnder = (cwd: string, path: string): string[] =>
  isDir(join(cwd, path))
    ? readdirSync(join(cwd, path))
        .sort()
        .flatMap((name) =>
          isDir(join(cwd, path, name)) ? filesUnder(cwd, `${path}/${name}`) : [`${path}/${name}`],
        )
    : [];

/** One stub per moved path: a generated file at the old path that links to the new one. */
function planRedirects(cwd: string, config: Config, plan: Plan) {
  const redirects = config.redirects;
  if (!redirects) return;
  const marker = `<!-- ${config.header} -->`;
  const template = readTemplate(cwd, config, redirects.template);
  for (const entry of redirects.entries) {
    if (!redirects.roots.some((root) => entry.from.startsWith(root)) || !entry.from.endsWith(".md"))
      throw new ScaffoldError(
        `Redirect "${entry.from}" must be a .md path under ${redirects.roots.join(" or ")}.`,
      );
    if (plan.files.has(entry.from))
      throw new ScaffoldError(`Redirect "${entry.from}" is listed twice.`);
    plan.files.set(
      entry.from,
      render(template, {
        header: config.header,
        to: entry.to,
        link: posix.relative(posix.dirname(entry.from), entry.to),
        note: entry.note ? `\n${entry.note}\n` : "",
      }),
    );
  }
  for (const root of redirects.roots) {
    for (const file of filesUnder(cwd, root.replace(/\/$/, ""))) {
      if (plan.files.has(file)) continue;
      if (readFileSync(join(cwd, file), "utf8").startsWith(marker)) plan.stale.push(file);
    }
  }
}

/** The text for the Instructions box: each task and its files, as paths from the project root. */
function planInstructions(cwd: string, config: Config, plan: Plan) {
  const settings = config.instructions;
  if (!settings) return;
  const sourcePath = join(cwd, settings.source);
  if (!existsSync(sourcePath))
    throw new ScaffoldError(`Instructions source is missing: ${settings.source}`);
  const rows = readFileSync(sourcePath, "utf8")
    .split("\n")
    .filter((line) => line.trim().startsWith("|"))
    .map((line) =>
      line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((cells, index) => index > 0 && !cells.every((cell) => /^:?-+:?$/.test(cell)));
  if (rows.length === 0)
    throw new ScaffoldError(`${settings.source} has no table of tasks to build instructions from.`);
  const routes = rows.map(([task = "", reads = ""]) => {
    const paths = [...reads.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)].map((match) =>
      posix.normalize(posix.join(posix.dirname(settings.source), match[1] ?? "")),
    );
    if (!task || paths.length === 0)
      throw new ScaffoldError(`${settings.source}: the row "${task}" links to no file.`);
    return `- ${task}: ${paths.join(", ")}`;
  });
  const text = render(readTemplate(cwd, config, settings.template), {
    routes: routes.join("\n"),
  }).trimEnd();
  plan.files.set(
    settings.output,
    [...settings.preamble, "", "```text", text, "```", ""].join("\n"),
  );
}

function planTree(cwd: string, tree: NonNullable<Config["tree"]>, plan: Plan) {
  const git = (...args: string[]) => spawnSync("git", args, { cwd, encoding: "utf8" });
  const tracked = git("ls-files");
  const untracked = git("ls-files", "--others", "--exclude-standard");
  if (tracked.error || tracked.status !== 0 || untracked.status !== 0) {
    plan.notChecked.push(`gen/drift: ${tree.output} was not checked (git is not available).`);
    return;
  }
  const skip = tree.skip.map((pattern) => new RegExp(pattern));
  const files = [...new Set(`${tracked.stdout}\n${untracked.stdout}\n${tree.output}`.split("\n"))]
    // git still lists tracked files that were deleted but not yet committed.
    .filter((file) => file && (file === tree.output || existsSync(join(cwd, file))))
    .filter((file) => !skip.some((pattern) => pattern.test(file)))
    .sort();
  type Node = Map<string, Node>;
  const top: Node = new Map();
  for (const file of files) {
    let node = top;
    for (const part of file.split("/")) {
      let child = node.get(part);
      if (!child) {
        child = new Map();
        node.set(part, child);
      }
      node = child;
    }
  }
  const lines: string[] = [];
  const draw = (node: Node, depth: number) => {
    const entries = [...node.entries()].sort(([aName, a], [bName, b]) =>
      a.size > 0 !== b.size > 0
        ? a.size > 0
          ? -1
          : 1
        : aName < bName
          ? -1
          : aName > bName
            ? 1
            : 0,
    );
    for (const [name, child] of entries) {
      lines.push(`${"  ".repeat(depth)}${name}${child.size > 0 ? "/" : ""}`);
      draw(child, depth + 1);
    }
  };
  draw(top, 0);
  plan.files.set(tree.output, [...tree.preamble, "", "```text", ...lines, "```", ""].join("\n"));
}

export function planAll(cwd: string, config: Config): Plan {
  const plan: Plan = { files: new Map(), stale: [], notChecked: [] };
  for (const root of config.roots) {
    if (!isDir(join(cwd, root.path))) throw new ScaffoldError(`Root does not exist: ${root.path}`);
    planRoot(cwd, config, root, plan);
  }
  planLibrary(cwd, config, plan);
  planRedirects(cwd, config, plan);
  planInstructions(cwd, config, plan);
  if (config.tree) planTree(cwd, config.tree, plan);
  return plan;
}
