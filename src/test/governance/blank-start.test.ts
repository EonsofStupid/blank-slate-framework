// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};
const installed = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });

describe("governance: blank start", () => {
  it("has no shadcn/ui files", () => {
    for (const path of ["components.json", "src/components/ui", "src/lib/utils.ts"]) {
      expect(existsSync(path), path).toBe(false);
    }
  });

  it("has none of the packages shadcn/ui pulls in", () => {
    const banned = installed.filter(
      (name) =>
        name.startsWith("@radix-ui/") ||
        [
          "class-variance-authority",
          "tailwind-merge",
          "tw-animate-css",
          "cmdk",
          "vaul",
          "sonner",
          "lucide-react",
        ].includes(name),
    );
    expect(banned).toEqual([]);
  });

  it("uses Biome and ArkType only: no ESLint, Prettier or Zod", () => {
    const banned = installed.filter((name) => name === "zod" || /eslint|prettier/.test(name));
    expect(banned).toEqual([]);
    for (const path of ["eslint.config.js", ".prettierrc", ".eslintrc.json"]) {
      expect(existsSync(path), path).toBe(false);
    }
    expect(installed).toEqual(expect.arrayContaining(["arktype", "@biomejs/biome"]));
  });

  it("holds no authored value in the stylesheet entry: no borrowed color tokens", () => {
    const css = readFileSync("src/styles.css", "utf8");
    expect(css).not.toMatch(/--(background|foreground|primary|sidebar|radius)\b/);
    expect(css).not.toMatch(/oklch\(/);
  });
});
