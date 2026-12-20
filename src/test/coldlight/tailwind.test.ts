// @vitest-environment node
// Compiles the app's real stylesheet entry with Tailwind and proves what an author, or an AI,
// can reach: Tailwind's own palette and scales make nothing, every class named after a token
// resolves to that token's variable, and every class the code base writes makes a rule.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { compile } from "tailwindcss";
import { beforeAll, describe, expect, it } from "vitest";

const TAILWIND = resolve("node_modules/tailwindcss");

async function compiler() {
  const entry = resolve("src/styles.css");
  return compile(readFileSync(entry, "utf8"), {
    base: dirname(entry),
    loadStylesheet: async (id: string, base: string) => {
      const path =
        id === "tailwindcss"
          ? join(TAILWIND, "index.css")
          : id.startsWith("tailwindcss/")
            ? join(TAILWIND, `${id.slice("tailwindcss/".length)}.css`)
            : resolve(base, id);
      return { path, base: dirname(path), content: readFileSync(path, "utf8") };
    },
  });
}

let build: (candidates: string[]) => string;
beforeAll(async () => {
  const tailwind = await compiler();
  build = (candidates) => tailwind.build(candidates);
});

/** The utility rules a class makes, or an empty string when it makes none. */
function rulesFor(name: string): string {
  const css = build([name]);
  const start = css.indexOf("@layer utilities {");
  if (start < 0) return "";
  const escaped = name.replace(/[^a-zA-Z0-9_-]/g, (char) => `\\${char}`);
  return css.slice(start).includes(`.${escaped}`) ? css.slice(start) : "";
}

/** Every class written in a className or layout string under src/, outside the tests. */
function classesInCode(): Map<string, string> {
  const found = new Map<string, string>();
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        if (path !== join("src", "test")) walk(path);
      } else if (/\.tsx?$/.test(name)) {
        const text = readFileSync(path, "utf8");
        for (const match of text.matchAll(/\b(?:className|layout)\s*[=:]\s*\{?\s*"([^"]*)"/g))
          for (const cls of (match[1] ?? "").split(/\s+/).filter(Boolean)) found.set(cls, path);
      }
    }
  };
  walk("src");
  return found;
}

describe("Tailwind on ColdLight tokens", () => {
  it.each([
    "bg-blue-500",
    "text-red-600",
    "border-gray-200",
    "gap-4",
    "p-6",
    "max-w-5xl",
    "shadow-md",
    "font-sans-serif",
    "md:flex",
    "lg:grid-cols-2",
    "ease-in-out",
    "duration-fast-ish",
  ])("makes nothing for Tailwind's own %s", (name) => {
    expect(rulesFor(name)).toBe("");
  });

  it.each([
    ["bg-surface-page", "background-color: var(--cl-surface-page)"],
    ["text-text-muted", "color: var(--cl-text-muted)"],
    ["border-line-subtle", "border-color: var(--cl-line-subtle)"],
    ["gap-inline-base", "gap: var(--cl-space-inline-base)"],
    ["py-block-roomy", "padding-block: var(--cl-space-block-roomy)"],
    ["text-inline-body", "font-size: var(--cl-text-size-inline-body)"],
    ["font-mono", "font-family: var(--cl-font-family-mono)"],
    ["font-bold", "font-weight: var(--cl-font-weight-bold)"],
    ["rounded-control", "border-radius: var(--cl-shape-corner-control)"],
    ["duration-enter", "transition-duration: var(--cl-motion-enter-duration)"],
    ["ease-standard", "transition-timing-function: var(--cl-easing-standard)"],
    ["aspect-wide", "aspect-ratio: var(--cl-ratio-wide)"],
    ["max-w-wide", "max-width: 64rem"],
    ["@compact:flex", "@container (width >= 36rem)"],
  ])("resolves %s to its token", (name, declaration) => {
    expect(rulesFor(name)).toContain(declaration);
  });

  it("makes a rule for every class the code base writes", () => {
    const dead = [...classesInCode()]
      .filter(([name]) => rulesFor(name) === "")
      .map(([name, file]) => `${name} in ${file}`);
    expect(dead).toEqual([]);
  });
});
