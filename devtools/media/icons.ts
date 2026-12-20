// Icons: one authored SVG per icon goes in; SVGO optimises it; what is left is checked and
// written as data, a list of shapes per name. No colour and no size is kept: the Icon kind
// takes colour from the text around it and size from a token.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { optimize, type Config as SvgoConfig } from "svgo";
import { type Config, type Finding, NAME } from "./schema.ts";

/** The shapes an icon may be drawn with, and the attributes each may keep. */
const GEOMETRY: Record<string, readonly string[]> = {
  path: ["d"],
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  rect: ["x", "y", "width", "height", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  polyline: ["points"],
  polygon: ["points"],
};
/** The only paint an icon may name: none, or the colour of the text around it. */
const PAINT = ["fill", "stroke"] as const;
const paintOf = (value: string) =>
  value.toLowerCase() === "currentcolor"
    ? "currentColor"
    : value.toLowerCase() === "none"
      ? "none"
      : undefined;

const OPTIMISE: SvgoConfig = {
  multipass: true,
  plugins: [{ name: "preset-default" }, { name: "removeDimensions" }, { name: "removeTitle" }],
};

export type IconShape = [tag: string, attributes: Record<string, string>];

export interface IconPlan {
  /** The generated file's text; undefined when a source broke a rule. */
  text: string | undefined;
  names: string[];
  findings: Finding[];
}

interface Node {
  type: string;
  name?: string;
  attributes?: Record<string, string>;
  children?: Node[];
}

const attribute = (node: Node, name: string) => node.attributes?.[name];

/** Reads the optimised markup into shapes, and lists what breaks the drawing rules. */
function shapesOf(markup: string, box: number): { shapes: IconShape[]; problems: string[] } {
  const shapes: IconShape[] = [];
  const problems: string[] = [];
  const found: { root?: Node | undefined } = {};
  optimize(markup, {
    plugins: [
      {
        name: "media/read",
        fn: (tree) => {
          found.root = (tree as Node).children?.find((child) => child.type === "element");
          return null;
        },
      },
    ],
  });
  const { root } = found;
  if (root?.name !== "svg") return { shapes, problems: ["it is not an SVG drawing"] };
  if (attribute(root, "viewBox") !== `0 0 ${box} ${box}`)
    problems.push(`its viewBox is not "0 0 ${box} ${box}"`);
  const paint = (node: Node, where: string) => {
    for (const name of PAINT) {
      const value = node.attributes?.[name];
      if (value !== undefined && paintOf(value) === undefined)
        problems.push(`${where} sets ${name}="${value}"; only currentColor and none are allowed`);
    }
    if (attribute(node, "style") !== undefined) problems.push(`${where} carries a style attribute`);
  };
  paint(root, "the root");
  for (const child of root.children ?? []) {
    if (child.type !== "element") continue;
    const name = child.name ?? "";
    const allowed = GEOMETRY[name];
    if (!allowed) {
      problems.push(`<${name}> is not a shape an icon may hold`);
      continue;
    }
    paint(child, `<${name}>`);
    const attributes: Record<string, string> = {};
    for (const key of allowed) {
      const value = child.attributes?.[key];
      if (value !== undefined) attributes[key] = value;
    }
    for (const key of PAINT) {
      const value = paintOf(child.attributes?.[key] ?? "");
      if (value !== undefined) attributes[key] = value;
    }
    shapes.push([name, attributes]);
  }
  if (shapes.length === 0 && problems.length === 0) problems.push("it draws nothing");
  return { shapes, problems };
}

/** Works out the icon registry from the authored folder. Writes nothing. */
export function planIcons(cwd: string, config: Config): IconPlan {
  const { source, box } = config.icons;
  const findings: Finding[] = [];
  const table: Record<string, IconShape[]> = {};
  const folder = join(cwd, source);
  const files = existsSync(folder) ? readdirSync(folder).sort() : [];
  for (const file of files) {
    if (!file.endsWith(".svg")) continue;
    const path = `${source}/${file}`;
    const name = basename(file, ".svg");
    const fail = (what: string) =>
      findings.push({ ruleId: "media/icon-source", file: path, line: 1, message: what });
    if (!NAME.test(name)) {
      fail(`Icon "${name}" is not named in lowercase words joined by hyphens.`);
      continue;
    }
    let optimised: string;
    try {
      optimised = optimize(readFileSync(join(folder, file), "utf8"), OPTIMISE).data;
    } catch {
      fail(`Icon "${name}" could not be read as SVG.`);
      continue;
    }
    const { shapes, problems } = shapesOf(optimised, box);
    for (const problem of problems) fail(`Icon "${name}": ${problem}.`);
    if (problems.length === 0) table[name] = shapes;
  }
  const names = Object.keys(table);
  if (findings.length > 0) return { text: undefined, names, findings };
  const text = [
    `// ${config.header}`,
    `export const ICON_BOX = ${box};`,
    "",
    "/** What each icon draws: a list of shapes, each a tag and its attributes. */",
    `export const ICONS = ${JSON.stringify(table, null, 2)} as const;`,
    "",
    "export type IconName = keyof typeof ICONS;",
    "",
    "export const ICON_NAMES = Object.keys(ICONS) as IconName[];",
    "",
  ].join("\n");
  return { text, names, findings };
}
