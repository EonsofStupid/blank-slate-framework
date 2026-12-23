// @vitest-environment node
// Proves the structure rules against real files under the project's real settings: the file
// set of a unit, the pair a kind is made of, importing a unit through its folder, and the depth
// limit. Each rule is broken in turn and must name its file; then through BeBop and here.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import { type Config, runFitness } from "../../../devtools/fitness";
import { cleanKbProjects, kbProject } from "./kb-project";

afterEach(cleanKbProjects);

const real = JSON.parse(readFileSync("fitness.config.json", "utf8")) as Config;
const LIB = "src/lib/coldlight";

/** A valid knowledge base plus the real structure settings and one valid unit in every layer. */
const VALID: Record<string, string> = {
  [`${LIB}/primitives/box/box.tsx`]: "export const Box = 1;\n",
  [`${LIB}/primitives/box/index.ts`]: 'export * from "./box";\n',
  [`${LIB}/primitives/style/style.ts`]: "export const clStyle = 1;\n",
  [`${LIB}/primitives/style/index.ts`]: 'export * from "./style";\n',
  [`${LIB}/primitives/index.ts`]: 'export * from "./box";\n',
  [`${LIB}/components/button/button.tsx`]:
    'import { Box } from "../../primitives";\nimport { examples } from "./button.examples";\nexport const Button = [Box, examples];\n',
  [`${LIB}/components/button/button.examples.ts`]: "export const examples = [];\n",
  [`${LIB}/components/button/index.ts`]: 'export * from "./button";\n',
  [`${LIB}/components/index.ts`]: 'export * from "./button";\n',
  [`${LIB}/patterns/story-list/story-list.tsx`]:
    'import { Button } from "../../components";\nexport const StoryList = Button;\n',
  [`${LIB}/patterns/story-list/story-list.examples.ts`]: "export const examples = [];\n",
  [`${LIB}/patterns/story-list/index.ts`]: 'export * from "./story-list";\n',
  [`${LIB}/patterns/index.ts`]: 'export * from "./story-list";\n',
  [`${LIB}/templates/index.ts`]: "export {};\n",
  "tokens/recipes/button.json": "{}\n",
  "tokens/component/button.json": "{}\n",
  "src/domain/shop/cart/index.ts": 'export * from "./ui/Cart";\n',
  "src/domain/shop/cart/ui/Cart.tsx":
    'import { Button } from "@/lib/coldlight/components";\nexport const Cart = Button;\n',
  "src/routes/index.tsx": 'import { Cart } from "@/domain/shop/cart";\nexport const Page = Cart;\n',
};

function project(changes: Record<string, string | null> = {}) {
  const p = kbProject();
  const config = JSON.parse(readFileSync(join(p.root, "fitness.config.json"), "utf8")) as Config;
  if (!real.structure) throw new Error("fitness.config.json has no structure section");
  p.write("fitness.config.json", JSON.stringify({ ...config, structure: real.structure }));
  for (const [path, text] of Object.entries({ ...VALID, ...changes }))
    if (text !== null) p.write(path, text);
  return p;
}

describe("fitness: structure/kind-files", () => {
  it("passes for one valid unit in each layer", () => {
    expect(project().fired()).toEqual([]);
  });

  it.each([
    ["a missing examples file", { [`${LIB}/components/button/button.examples.ts`]: null }],
    ["a missing index", { [`${LIB}/patterns/story-list/index.ts`]: null }],
    ["a primitive with no source file", { [`${LIB}/primitives/box/box.tsx`]: null }],
  ])("fires for %s, naming the file that is missing", (_name, change) => {
    const [missing] = Object.keys(change);
    expect(project(change as Record<string, null>).fired()).toEqual([
      `structure/kind-files ${missing}`,
    ]);
  });

  it("accepts either ending for a primitive, and only the one ending for a component", () => {
    expect(
      project({
        [`${LIB}/components/button/button.tsx`]: null,
        [`${LIB}/components/button/button.ts`]: "export const Button = 1;\n",
      }).fired(),
    ).toEqual([
      `structure/kind-files ${LIB}/components/button/button.ts`,
      `structure/kind-files ${LIB}/components/button/button.tsx`,
    ]);
  });

  it.each([
    [`${LIB}/components/button/helpers.ts`, "a file the pattern does not know: helpers.ts"],
    [`${LIB}/components/button/parts/label.tsx`, "holds files only, not the folder parts/"],
    [`${LIB}/patterns/loose.tsx`, "is a loose file"],
  ])("fires for %s", (path, words) => {
    const result = project({ [path]: "export const x = 1;\n" }).run();
    const found = result.findings.filter((finding) => finding.ruleId === "structure/kind-files");
    expect(found).toHaveLength(1);
    expect(path.startsWith(found[0]?.file ?? "none")).toBe(true);
    expect(found[0]?.message).toContain(words);
  });

  it("fires for a unit folder whose name is not lowercase words joined by hyphens", () => {
    const fired = project({
      [`${LIB}/primitives/BigBox/BigBox.tsx`]: "export const x = 1;\n",
      [`${LIB}/primitives/BigBox/index.ts`]: 'export * from "./BigBox";\n',
    }).fired();
    expect(fired).toEqual([`structure/kind-files ${LIB}/primitives/BigBox`]);
  });
});

describe("fitness: structure/kind-pair", () => {
  const card = {
    [`${LIB}/components/card/card.tsx`]: "export const Card = 1;\n",
    [`${LIB}/components/card/card.examples.ts`]: "export const examples = [];\n",
    [`${LIB}/components/card/index.ts`]: 'export * from "./card";\n',
  };

  it("fires for a component folder with no recipe and no tokens file", () => {
    const result = project(card).run();
    expect(result.findings.map((finding) => `${finding.ruleId} ${finding.file}`)).toEqual([
      `structure/kind-pair ${LIB}/components/card`,
      `structure/kind-pair ${LIB}/components/card`,
    ]);
    expect(result.findings.map((finding) => finding.message).join(" ")).toContain(
      "tokens/recipes/card.json is missing",
    );
    expect(result.findings.map((finding) => finding.message).join(" ")).toContain(
      "tokens/component/card.json is missing",
    );
  });

  it("passes once both files exist", () => {
    expect(
      project({
        ...card,
        "tokens/recipes/card.json": "{}\n",
        "tokens/component/card.json": "{}\n",
      }).fired(),
    ).toEqual([]);
  });

  it("fires for a recipe with no unit folder, and for one with no tokens file", () => {
    expect(project({ "tokens/recipes/badge.json": "{}\n" }).fired()).toEqual([
      "structure/kind-pair tokens/recipes/badge.json",
      "structure/kind-pair tokens/recipes/badge.json",
    ]);
    expect(project({ "tokens/component/button.json": null }).fired()).toEqual([
      `structure/kind-pair ${LIB}/components/button`,
      "structure/kind-pair tokens/recipes/button.json",
    ]);
  });

  it("lets a pattern have a recipe or none, and never counts a primitive as a kind's home", () => {
    expect(
      project({
        "tokens/recipes/story-list.json": "{}\n",
        "tokens/component/story-list.json": "{}\n",
      }).fired(),
    ).toEqual([]);
    expect(
      project({
        "tokens/recipes/box.json": "{}\n",
        "tokens/component/box.json": "{}\n",
      }).fired(),
    ).toEqual(["structure/kind-pair tokens/recipes/box.json"]);
  });
});

describe("fitness: structure/kind-entry", () => {
  it.each([
    ["src/domain/shop/cart/ui/Cart.tsx", "@/lib/coldlight/components/button/button"],
    [`${LIB}/patterns/story-list/story-list.tsx`, "../../components/button/button.examples"],
    ["src/routes/index.tsx", "@/lib/coldlight/primitives/style/style"],
  ])("fires when %s imports a file inside a unit", (file, specifier) => {
    const result = project({
      [file]: `// first line\nimport { x } from "${specifier}";\nexport const y = x;\n`,
    }).run();
    const found = result.findings.filter((finding) => finding.ruleId === "structure/kind-entry");
    expect(found.map((finding) => [finding.file, finding.line])).toEqual([[file, 2]]);
    expect(found[0]?.message).toContain(specifier);
  });

  it("passes for the unit's own files, the unit's folder and the layer, and leaves tests alone", () => {
    expect(
      project({
        "src/test/thing.test.ts":
          'import { clStyle } from "@/lib/coldlight/primitives/style/style";\nexport const c = clStyle;\n',
        "src/domain/shop/cart/ui/Cart.tsx":
          'import { Button } from "@/lib/coldlight/components/button";\nimport { Box } from "@/lib/coldlight/primitives";\nimport { x } from "@/lib/coldlight/components/button/index";\nexport const Cart = [Button, Box, x];\n',
      }).fired(),
    ).toEqual([]);
  });
});

describe("fitness: structure/depth", () => {
  it("fires when a route reaches five folders deep into a feature", () => {
    const result = project({
      "src/routes/index.tsx":
        'import { Cart } from "@/domain/shop/cart/ui/Cart";\nexport const Page = Cart;\n',
    }).run();
    expect(result.findings.map((finding) => `${finding.ruleId} ${finding.file}`)).toEqual([
      "structure/depth src/routes/index.tsx",
    ]);
    expect(result.findings[0]?.message).toContain("src/domain/shop/cart/");
    expect(result.findings[0]?.message).toContain("The limit there is 4");
  });

  it("lets the boundary that owns a deep file import it, and leaves tests alone", () => {
    expect(
      project({
        "src/domain/shop/cart/hooks.ts":
          'import { Cart } from "./ui/Cart";\nexport const c = Cart;\n',
        "src/test/cart.test.ts":
          'import { Cart } from "@/domain/shop/cart/ui/Cart";\nexport const c = Cart;\n',
      }).fired(),
    ).toEqual([]);
  });

  it("allows one level more inside the UI library, and no further", () => {
    const deep = {
      [`${LIB}/components/button/deep/inner.ts`]: "export const inner = 1;\n",
      "src/routes/index.tsx":
        'import { inner } from "@/lib/coldlight/components/button/deep/inner";\nexport const Page = inner;\n',
    };
    const fired = project(deep).fired();
    expect(fired).toContain("structure/depth src/routes/index.tsx");
    // The same file imported from inside its own unit is within the boundary.
    expect(
      project({
        [`${LIB}/components/button/deep/inner.ts`]: "export const inner = 1;\n",
        [`${LIB}/components/button/button.tsx`]:
          'import { inner } from "./deep/inner";\nexport const Button = inner;\n',
      })
        .fired()
        .filter((line) => line.startsWith("structure/depth")),
    ).toEqual([]);
  });
});

describe("fitness structure through BeBop", () => {
  it("fails the run with the fix for a unit that lost its examples, and passes once restored", () => {
    const p = project({ [`${LIB}/components/button/button.examples.ts`]: null });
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
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["structure/kind-files"]);
    expect(result.xml).toContain('<finding tool="fitness" rule="structure/kind-files"');
    expect(result.xml).toContain('registered="true"');
    expect(result.xml).toContain(
      `<location file="${LIB}/components/button/button.examples.ts" line="1"`,
    );
    expect(result.xml).toContain("bun run new:kind");

    p.write(`${LIB}/components/button/button.examples.ts`, "export const examples = [];\n");
    expect(runBebop({ cwd: p.root }).ok).toBe(true);
  });
});

describe("fitness: this repository's structure", () => {
  it("has every unit in its folder, every kind paired, and no import past a boundary", () => {
    const findings = runFitness({ cwd: process.cwd() }).findings.filter((finding) =>
      finding.ruleId.startsWith("structure/"),
    );
    expect(findings).toEqual([]);
  });

  it("checks the layers the generator writes, so neither can drift from the other", () => {
    const scaffold = JSON.parse(readFileSync("scaffold.config.json", "utf8")) as {
      library: { root: string; layers: { path: string }[] };
    };
    expect(real.structure?.library.root).toBe(scaffold.library.root);
    expect(real.structure?.library.layers.map((layer) => layer.path)).toEqual(
      scaffold.library.layers.map((layer) => layer.path),
    );
  });
});
