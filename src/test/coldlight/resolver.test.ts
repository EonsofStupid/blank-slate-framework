// @vitest-environment node
// The resolver runs with no browser: this file has no DOM. A kind, a preset and a state go in;
// data attributes and CSS variables come out, and every unknown name fails with the valid ones.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { clStyle } from "@/lib/coldlight/primitives";
import { type Kind, ResolveError, renderForge } from "@/lib/coldlight/resolver";

describe("resolver: renderForge", () => {
  it("marks a root with its kind and the preset's variant choices", () => {
    expect(renderForge({ kind: "button", preset: "accent" })).toEqual({
      kind: "button",
      dataAttrs: { "data-cl-component": "button", "data-tone": "accent" },
      cssVars: {},
    });
  });

  it("marks a part, and leaves the part off for the root", () => {
    expect(renderForge({ kind: "color-wheel", part: "track" }).dataAttrs).toEqual({
      "data-cl-component": "color-wheel",
      "data-cl-part": "track",
    });
    expect(renderForge({ kind: "color-wheel", part: "root" }).dataAttrs).toEqual({
      "data-cl-component": "color-wheel",
    });
  });

  it("lets a variant choice win over the preset, and skips one that is undefined", () => {
    const look = renderForge({
      kind: "text-block",
      preset: "warning",
      variants: { level: "caption", tone: undefined },
    });
    expect(look.dataAttrs).toEqual({
      "data-cl-component": "text-block",
      "data-level": "caption",
      "data-tone": "warning",
    });
  });

  it("marks only the states that are on", () => {
    const look = renderForge({ kind: "button", state: { hovered: true, pressed: false } });
    expect(look.dataAttrs).toEqual({ "data-cl-component": "button", "data-hovered": "true" });
  });

  it("binds a token as a var() chain that falls back to what the token references today", () => {
    const look = renderForge({
      kind: "hue-preview",
      part: "swatch",
      bind: { "cl-hue-preview-swatch-color": "cl-hue-preview-step-200" },
    });
    expect(look.cssVars).toEqual({
      "--cl-hue-preview-swatch-color":
        "var(--cl-hue-preview-step-200, var(--cl-hue-preview-step-500))",
    });
  });

  it("marks an element that starts a section style, on a root and on a part", () => {
    expect(
      renderForge({ kind: "region", preset: "flat", sectionStyle: "retro" }).dataAttrs,
    ).toEqual({
      "data-cl-component": "region",
      "data-material": "flat",
      "data-cl-section-style": "retro",
    });
    expect(
      renderForge({ kind: "select", part: "popover", sectionStyle: "glass" }).dataAttrs,
    ).toEqual({
      "data-cl-component": "select",
      "data-cl-part": "popover",
      "data-cl-section-style": "glass",
    });
    // Left out or undefined, the element starts no section.
    expect(renderForge({ kind: "region", sectionStyle: undefined }).dataAttrs).toEqual({
      "data-cl-component": "region",
    });
  });

  it("refuses a section style the token build did not write, and lists the ones it did", () => {
    expect(() => renderForge({ kind: "region", sectionStyle: "brutal" })).toThrow(ResolveError);
    expect(() => renderForge({ kind: "region", sectionStyle: "brutal" })).toThrow(
      'Unknown section style "brutal" for region. Valid names: flat, glass, retro.',
    );
  });

  it("returns the same output for the same input, and never the same object", () => {
    const input = { kind: "region", preset: "glass" } as const;
    expect(renderForge(input)).toEqual(renderForge(input));
    expect(renderForge(input)).not.toBe(renderForge(input));
    expect(renderForge(input).dataAttrs).not.toBe(renderForge(input).dataAttrs);
  });

  it.each([
    [
      { kind: "nope" as Kind },
      `Unknown kind "nope". Valid kinds: ${Object.keys(RECIPES).join(", ")}.`,
    ],
    [
      { kind: "button", preset: "loud" },
      /Unknown preset "loud" for button\. Valid names: neutral, accent\./,
    ],
    [{ kind: "button", part: "icon" }, /Unknown part "icon" for button\. Valid names: root\./],
    [
      { kind: "button", variants: { size: "big" } },
      /Unknown variant "size" for button\. Valid names: tone\./,
    ],
    [
      { kind: "button", variants: { tone: "loud" } },
      /Unknown tone value "loud" for button\. Valid names: accent, neutral\./,
    ],
    [
      { kind: "button", state: { open: true } },
      /Unknown state "open" for button\. Valid names: disabled, focus-visible, hovered, pressed\./,
    ],
    [
      { kind: "button", bind: { "cl-button-background": "cl-accent-base" } },
      /Unknown bindable token "cl-button-background" for button\. Valid names: none\./,
    ],
  ] as const)("fails on %j with the valid names", (input, message) => {
    expect(() => renderForge(input as Parameters<typeof renderForge>[0])).toThrow(ResolveError);
    expect(() => renderForge(input as Parameters<typeof renderForge>[0])).toThrow(message);
  });

  it("imports nothing from React and touches no DOM", () => {
    const source = readFileSync("src/lib/coldlight/resolver/index.ts", "utf8");
    expect(source).not.toMatch(/from "react|document\.|window\.|use[A-Z]\w+\(/);
    expect(typeof document).toBe("undefined");
  });
});

describe("resolver: clStyle", () => {
  it("merges ColdLight variables, later ones winning", () => {
    expect(clStyle({ "--cl-a": "1", "--cl-b": "2" }, undefined, { "--cl-b": "3" })).toEqual({
      "--cl-a": "1",
      "--cl-b": "3",
    });
  });

  it("refuses anything that is not a ColdLight variable", () => {
    expect(() => clStyle({ color: "red" } as never)).toThrow(/"color" is not one/);
    expect(() => clStyle({ "--other": "1" } as never)).toThrow(/"--other" is not one/);
  });
});

describe("resolver: names are checked as types before they are checked at run time", () => {
  it("takes the names a kind's recipe declares", () => {
    expect(renderForge({ kind: "button", preset: "accent" }).dataAttrs["data-tone"]).toBe("accent");
    expect(
      renderForge({ kind: "frame", part: "rail", variants: { mode: "icons" } }).dataAttrs,
    ).toEqual({ "data-cl-component": "frame", "data-cl-part": "rail", "data-mode": "icons" });
    expect(renderForge({ kind: "link", state: { hovered: true } }).dataAttrs["data-hovered"]).toBe(
      "true",
    );
  });

  it("refuses a name the recipe does not declare, at compile time and again at run time", () => {
    // Each line below must be a type error: an unused directive fails the typecheck.
    // @ts-expect-error: the frame has no part called header any more
    expect(() => renderForge({ kind: "frame", part: "header" })).toThrow(/Unknown part "header"/);
    // @ts-expect-error: a button has no preset called loud
    expect(() => renderForge({ kind: "button", preset: "loud" })).toThrow(/Unknown preset "loud"/);
    // @ts-expect-error: the rail has no mode called tiny
    expect(() => renderForge({ kind: "frame", variants: { mode: "tiny" } })).toThrow(
      /Unknown mode value "tiny"/,
    );
    // @ts-expect-error: a card has no states at all
    expect(() => renderForge({ kind: "card", state: { hovered: true } })).toThrow(
      /Unknown state "hovered"/,
    );
    // @ts-expect-error: no recipe is called widget
    expect(() => renderForge({ kind: "widget" })).toThrow(/Unknown kind "widget"/);
  });
});
