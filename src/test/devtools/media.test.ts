// @vitest-environment node
// Proves the media tool end to end: authored icons and images go in, the real command runs,
// and a registry, a manifest, encoded files, an exit code and a rule id come out. A stale or
// hand-edited output fails the check, through BeBop too, with the registry's remediation.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { runBebop } from "../../../devtools/bebop";
import {
  build,
  check,
  type Encoder,
  loadConfig,
  MediaError,
  planIcons,
  RULE_IDS,
} from "../../../devtools/media";

const CLI = resolve("devtools/media/cli.ts");
const REGISTRY = resolve("devtools/rules/registry.json");
const config = loadConfig(".");
const ICONS = config.icons.source;
const IMAGES = config.images.source;

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

/** A copy of this repository's media sources and config in a temporary folder. */
function project(options: { images?: boolean } = {}) {
  const root = mkdtempSync(join(tmpdir(), "media-"));
  roots.push(root);
  cpSync("media.config.json", join(root, "media.config.json"));
  cpSync(ICONS, join(root, ICONS), { recursive: true });
  if (options.images !== false) cpSync(IMAGES, join(root, IMAGES), { recursive: true });
  const at = (path: string) => join(root, path);
  return {
    root,
    at,
    read: (path: string) => readFileSync(at(path), "utf8"),
    write: (path: string, text: string) => writeFileSync(at(path), text),
    cli: (...args: string[]) => {
      const run = spawnSync("node", [CLI, ...args], { cwd: root, encoding: "utf8" });
      return { status: run.status, out: run.stdout, err: run.stderr };
    },
    rules: () => check(root, config).findings.map((finding) => `${finding.ruleId} ${finding.file}`),
  };
}

/** Stands in for the image library: writes a few bytes that name what was asked for. */
const fake: Encoder = {
  describe: async () => ({ width: 800, height: 400, alpha: false }),
  encode: async (_source, { width, format }) => ({
    data: new TextEncoder().encode(`${format}:${width}`),
    width,
    height: width / 2,
    alpha: false,
  }),
};
const fakeLoader = async () => fake;

describe("media: icons", () => {
  it("turns every authored icon into shapes with no colour and no size", () => {
    const plan = planIcons(".", config);
    expect(plan.findings).toEqual([]);
    expect(plan.names.length).toBeGreaterThanOrEqual(20);
    expect(plan.text).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|oklch|stroke-width|"style"/i);
    expect(plan.text).not.toContain("<title>");
  });

  it.each([
    ["a colour", '<path d="M1 1h2" stroke="#f00"/>', /sets stroke="/],
    ["a style", '<path d="M1 1h2" style="opacity:.5"/>', /style/],
    ["a picture inside", '<image href="x.png"/>', /<image>/],
    ["a text", "<text>hi</text>", /<text>/],
  ])("media/icon-source: an icon with %s fails", (_what, body, message) => {
    const p = project({ images: false });
    p.write(
      `${ICONS}/broken.svg`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`,
    );
    const found = check(p.root, config).findings.filter((f) => f.ruleId === "media/icon-source");
    expect(found.map((f) => f.file)).toEqual([`${ICONS}/broken.svg`]);
    expect(found.map((f) => f.message).join(" ")).toMatch(message);
  });

  it("media/icon-source: a numbered name or another square fails", () => {
    const p = project({ images: false });
    const ok = p.read(`${ICONS}/plus.svg`);
    p.write(`${ICONS}/plus-two.svg`, ok.replace("0 0 24 24", "0 0 16 16"));
    p.write(`${ICONS}/plus2.svg`, ok);
    expect(
      p
        .rules()
        .filter((rule) => rule.startsWith("media/icon-source"))
        .sort(),
    ).toEqual([`media/icon-source ${ICONS}/plus-two.svg`, `media/icon-source ${ICONS}/plus2.svg`]);
  });
});

describe("media: images", () => {
  it("writes AVIF, WebP and a fallback per width, then a manifest that lists them best first", async () => {
    const p = project();
    const result = await build(p.root, config, fakeLoader);
    // Two vector sources at every width, one raster source at the widths it can fill.
    const fits = config.images.widths.filter((width) => width <= 800).length;
    expect(result.encoded.length).toBe(3 * (2 * config.images.widths.length + fits));
    expect(p.rules()).toEqual([]);
    const manifest = p.read(config.images.manifest);
    expect(manifest).toContain('"type": "image/avif"');
    expect(manifest.indexOf("image/avif")).toBeLessThan(manifest.indexOf("image/webp"));
    // A vector source is drawn at every width; a raster source is never enlarged.
    expect(manifest).toContain("/media/dawn-960.avif 960w");
    expect(existsSync(p.at(`${config.images.output}/ripple-960.avif`))).toBe(false);
  });

  it("encodes nothing on a second build when nothing changed", async () => {
    const p = project();
    await build(p.root, config, fakeLoader);
    const again = await build(p.root, config, async () => {
      throw new Error("the encoder was loaded");
    });
    expect(again.encoded).toEqual([]);
  });

  it("isolates the image library: when it cannot load, build says so and check still runs", async () => {
    const p = project();
    const missing = async (): Promise<Encoder> => {
      throw new MediaError('The image library "sharp" could not be loaded');
    };
    await expect(build(p.root, config, missing)).rejects.toThrow(/sharp/);
    expect(p.rules()).toContain(`media/generated-fresh ${config.images.lock}`);
  });

  it("media/image-source: an unreadable type or a second file for one name fails", () => {
    const p = project();
    p.write(`${IMAGES}/notes.txt`, "x");
    cpSync(p.at(`${IMAGES}/dawn.svg`), p.at(`${IMAGES}/dawn.png`));
    expect(
      p
        .rules()
        .filter((rule) => rule.startsWith("media/image-source"))
        .sort(),
    ).toEqual([`media/image-source ${IMAGES}/dawn.svg`, `media/image-source ${IMAGES}/notes.txt`]);
  });
});

describe("media: freshness (media/generated-fresh)", () => {
  const built = async () => {
    const p = project();
    await build(p.root, config, fakeLoader);
    expect(p.rules()).toEqual([]);
    return p;
  };

  it("fails when the icon registry is edited by hand or an icon changes", async () => {
    const p = await built();
    p.write(config.icons.output, `${p.read(config.icons.output)}// edited\n`);
    expect(p.rules()).toEqual([`media/generated-fresh ${config.icons.output}`]);
    await build(p.root, config, fakeLoader);
    p.write(`${ICONS}/minus.svg`, p.read(`${ICONS}/minus.svg`).replace("M5 12h14", "M4 12h16"));
    expect(p.rules()).toEqual([`media/generated-fresh ${config.icons.output}`]);
  });

  it("fails when a source changes, a file is edited, removed or left over, or the manifest is edited", async () => {
    const p = await built();
    const out = config.images.output;
    const [first = ""] = readdirSync(p.at(out)).sort();
    p.write(`${IMAGES}/tiles.svg`, p.read(`${IMAGES}/tiles.svg`).replace("#f6c453", "#f6c454"));
    p.write(`${out}/${first}`, "edited");
    p.write(`${out}/stray.webp`, "stray");
    rmSync(p.at(`${out}/tiles-320.webp`));
    p.write(config.images.manifest, "// edited\n");
    expect(p.rules().sort()).toEqual(
      [
        `media/generated-fresh ${IMAGES}/tiles.svg`,
        `media/generated-fresh ${out}/${first}`,
        `media/generated-fresh ${out}/stray.webp`,
        `media/generated-fresh ${out}/tiles-320.webp`,
        `media/generated-fresh ${config.images.manifest}`,
      ].sort(),
    );
    await build(p.root, config, fakeLoader);
    expect(p.rules()).toEqual([]);
    expect(existsSync(p.at(`${out}/stray.webp`))).toBe(false);
  });

  it("fails when a source is removed after it was built, or a new one is never built", async () => {
    const p = await built();
    rmSync(p.at(`${IMAGES}/ripple.png`));
    cpSync(p.at(`${IMAGES}/dawn.svg`), p.at(`${IMAGES}/dusk.svg`));
    expect(p.rules()).toContain(`media/generated-fresh ${config.images.lock}`);
    expect(p.rules()).toContain(`media/generated-fresh ${IMAGES}/dusk.svg`);
  });

  it("the real command exits 1 with the rule, and BeBop attaches the registry's remediation", async () => {
    const p = await built();
    expect(p.cli("check").status).toBe(0);
    p.write(config.icons.output, "// edited\n");
    const run = p.cli("check");
    expect(run.status).toBe(1);
    expect(run.err).toContain("[media/generated-fresh]");

    writeFileSync(
      join(p.root, "bebop.config.json"),
      JSON.stringify({
        registry: REGISTRY,
        log: "log/events.jsonl",
        sources: [{ tool: "media", format: "sarif", command: ["node", CLI, "check", "--sarif"] }],
      }),
    );
    const result = runBebop({ cwd: p.root });
    expect(result.ok).toBe(false);
    expect(result.failures).toEqual([]);
    expect(result.findings.map((item) => item.finding.ruleId)).toEqual(["media/generated-fresh"]);
    expect(result.xml).toContain('registered="true"');
    expect(result.xml).toContain("bun run assets:build");
  });

  it("a missing config is a failed command, not a pass", () => {
    const p = project();
    rmSync(p.at("media.config.json"));
    const run = p.cli("check", "--sarif");
    expect(run.status).toBe(1);
    expect(run.out).toBe("");
  });
});

describe("media: the real image library", () => {
  it("encodes a vector source into files that start with each format's signature", async () => {
    const p = project();
    rmSync(p.at(IMAGES), { recursive: true });
    cpSync(`${IMAGES}/tiles.svg`, p.at(`${IMAGES}/tiles.svg`));
    const { loadEncoder } = await import("../../../devtools/media");
    await build(p.root, { ...config, images: { ...config.images, widths: [64] } }, loadEncoder);
    const out = config.images.output;
    const head = (file: string) =>
      readFileSync(p.at(`${out}/${file}`))
        .subarray(0, 16)
        .toString("latin1");
    expect(head("tiles-64.avif")).toContain("ftypavif");
    expect(head("tiles-64.webp")).toMatch(/^RIFF.{4}WEBP/s);
    expect(head("tiles-64.png")).toContain("PNG");
  }, 30_000);
});

describe("media: this repository", () => {
  const registry = JSON.parse(readFileSync(REGISTRY, "utf8")) as {
    rules: { id: string; source: string }[];
  };

  it("has a registry entry for every rule the tool can report, and none it cannot", () => {
    const registered = registry.rules.filter((rule) => rule.source === "media").map((r) => r.id);
    expect(registered.sort()).toEqual([...RULE_IDS].sort());
  });

  it("has committed output that equals what the media build writes", () => {
    expect(check(".", config).findings).toEqual([]);
  });
});
