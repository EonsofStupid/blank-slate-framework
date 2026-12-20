// @vitest-environment node
// This repository's committed motion against its own sources: every kind that times something
// does so from tokens, neutralises its times under reduced motion, and no ColdLight file holds a
// time or a curve. No animation library is installed or imported: ColdLight plays motion itself.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { DURATIONS, EASINGS } from "@/lib/coldlight/generated/numbers";

const RULES = readFileSync("src/styles/components.css", "utf8");
const MANIFEST = JSON.parse(readFileSync("src/lib/coldlight/generated/manifest.json", "utf8")) as {
  tokens: { name: string; type: string; tier: string; path: string }[];
};
const recipe = (kind: string) =>
  JSON.parse(readFileSync(`tokens/recipes/${kind}.json`, "utf8")) as {
    parts: Record<string, { base?: Record<string, string>; enter?: object; exit?: object }>;
  };

const files = (folder: string): string[] =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

const reducedBlock = RULES.slice(RULES.indexOf("@media (prefers-reduced-motion: reduce)"));

describe("generated motion: the component stylesheet", () => {
  it.each([
    ["button", "root"],
    ["link", "root"],
    ["card", "root"],
    ["select", "control"],
    ["select", "popover"],
    ["text-field", "control"],
  ])("gives %s's %s a transition timed by its own tokens", (kind, part) => {
    const base = recipe(kind).parts[part]?.base ?? {};
    expect(base["transition-property"]).toBeTruthy();
    expect(base["transition-duration"]).toMatch(new RegExp(`^\\{${kind}\\.[a-z-]+\\}$`));
    expect(base["transition-timing-function"]).toMatch(new RegExp(`^\\{${kind}\\.[a-z-]+\\}$`));
  });

  it("opens and closes the select's popover with enter and exit looks", () => {
    const popover = '[data-cl-component="select"][data-cl-part="popover"]';
    const { popover: part } = recipe("select").parts as {
      popover?: { enter?: object; exit?: object };
    };
    expect(part?.enter).toBeDefined();
    expect(part?.exit).toBeDefined();
    expect(RULES).toContain(`  ${popover}[data-entering] {`);
    expect(RULES).toContain(`  ${popover}[data-exiting] {`);
    expect(RULES).toContain(`  @starting-style {\n    ${popover} {`);
  });

  it("points every component duration at the reduced-motion token, last in the layer", () => {
    const durations = MANIFEST.tokens.filter(
      (token) => token.tier === "component" && token.type === "duration",
    );
    expect(durations.length).toBeGreaterThanOrEqual(8);
    for (const token of durations)
      expect(reducedBlock, token.name).toContain(
        `--${token.name}: var(--cl-motion-reduced-duration);`,
      );
    expect(RULES.match(/prefers-reduced-motion/g)?.length).toBe(1);
    // Inside the layer, and nothing after it but the layer's close.
    expect(RULES.indexOf("@layer coldlight {")).toBeLessThan(RULES.indexOf("@media"));
    expect(reducedBlock.trimEnd().endsWith("  }\n}")).toBe(true);
  });

  it("times nothing with a raw value", () => {
    for (const line of RULES.split("\n").filter((text) =>
      /transition-(duration|timing)/.test(text),
    ))
      expect(line).toMatch(/: var\(--cl-[a-z0-9-]+\);$/);
    expect(RULES).not.toMatch(/\d(ms|s)\b|cubic-bezier|ease-(in|out)/);
  });
});

describe("generated motion: times for code", () => {
  it("writes every duration in seconds and every curve as four numbers", () => {
    const primitive = JSON.parse(readFileSync("tokens/primitive/motion.json", "utf8")) as {
      duration: Record<string, { $value: string } | string>;
      easing: Record<string, { $value: number[] } | string>;
    };
    for (const [name, token] of Object.entries(primitive.duration)) {
      if (typeof token === "string") continue;
      expect(DURATIONS[`cl-duration-${name}` as keyof typeof DURATIONS]).toBe(
        Number.parseFloat(token.$value) / 1000,
      );
    }
    for (const [name, token] of Object.entries(primitive.easing)) {
      if (typeof token === "string") continue;
      expect(EASINGS[`cl-easing-${name}` as keyof typeof EASINGS]).toEqual(token.$value);
    }
  });
});

describe("motion: no ColdLight file holds a time or a curve", () => {
  it.each(
    files("src/lib/coldlight").filter(
      (file) => /\.tsx?$/.test(file) && !file.includes("generated"),
    ),
  )("%s", (file) => {
    const text = readFileSync(file, "utf8");
    expect(text).not.toMatch(
      /\b\d+(\.\d+)?m?s\b|cubic-bezier|\bease(-in|-out|-in-out)?\b|stiffness|damping/,
    );
  });
});

describe("motion: ColdLight plays it natively, with no animation library", () => {
  const LIBRARIES = /from "(motion|framer-motion|motion-dom|motion-utils)(\/[a-z-]+)?"/;
  const manifest = JSON.parse(readFileSync("package.json", "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  it("lists no animation library in package.json", () => {
    const names = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
    expect(names.filter((name) => /^(motion|framer-motion)$/.test(name))).toEqual([]);
  });

  it("imports no animation library anywhere in the source", () => {
    const importers = files("src").filter(
      (file) =>
        /\.tsx?$/.test(file) &&
        !file.startsWith("src/test/") &&
        LIBRARIES.test(readFileSync(file, "utf8")),
    );
    expect(importers).toEqual([]);
  });

  it("has no motion adapter folder left to import", () => {
    expect(() => statSync("src/adapters/motion")).toThrow();
  });
});
