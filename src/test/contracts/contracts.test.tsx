// Proves the base files themselves: a correct declaration becomes a sealed unit that passes
// its kind's suite, and each way of breaking a declaration is refused with a named reason.
import { fireEvent, render, screen } from "@testing-library/react";
import { type } from "arktype";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import {
  ContractError,
  defineFeature,
  defineHook,
  definePlugin,
  defineService,
  defineUi,
  defineUtil,
  isUnit,
  operation,
} from "@/core/contracts";

import { describeUnitContract, unitsOf } from "./unit.contract";

const Note = type({ id: "string > 0", text: "string > 0" });
const store: (typeof Note.infer)[] = [];

const good = {
  feature: defineFeature({
    domain: "notes",
    name: "quick-note",
    summary: "Short notes kept in a list.",
  }),
  service: defineService({
    name: "quick-note",
    operations: {
      add: operation({
        input: type({ text: "string > 0" }),
        output: Note,
        run: ({ text }) => {
          const note = { id: String(store.length + 1), text };
          store.push(note);
          return note;
        },
      }),
      broken: operation({
        input: type({ text: "string" }),
        output: Note,
        // Returns a shape its own output schema refuses.
        run: ({ text }) => ({ id: "", text }) as typeof Note.infer,
      }),
    },
  }),
  util: defineUtil({
    name: "shout",
    fn: (text: string) => text.toUpperCase(),
    examples: [{ args: ["hi"], returns: "HI" }],
  }),
  hook: defineHook({ name: "useCounter", use: (start: number) => useState(start) }),
  plugin: definePlugin({
    name: "note-count",
    slot: "dashboard.summary",
    contribute: () => ({ label: "Notes" }),
  }),
  ui: defineUi({
    name: "NoteCard",
    props: type({ text: "string > 0", onRemove: "Function" }),
    render: ({ text, onRemove }) => (
      <button type="button" onClick={() => onRemove()}>
        {text}
      </button>
    ),
    examples: [{ text: "Example", onRemove: () => {} }],
  }),
};

for (const [name, unit] of Object.entries(good)) describeUnitContract(name, unit);

describe("contracts: units", () => {
  it("covers all six kinds here, so no suite goes unexercised", () => {
    expect(
      unitsOf(good)
        .map(([, unit]) => unit.kind)
        .sort(),
    ).toEqual(["feature", "hook", "plugin", "service", "ui", "util"]);
  });

  it("does not accept a look-alike object as a unit", () => {
    expect(isUnit({ kind: "util", name: "shout", fn: () => 1, examples: [] })).toBe(false);
    expect(isUnit({ ...good.util })).toBe(false);
  });

  it("makes units read-only", () => {
    expect(() => {
      (good.feature as { name: string }).name = "other";
    }).toThrow(TypeError);
  });
});

describe("contracts: a broken declaration is refused with its reason", () => {
  const cases: [string, () => unknown, RegExp][] = [
    [
      "feature with a folder name that is not kebab-case",
      () => defineFeature({ domain: "Notes", name: "x", summary: "Long enough summary." }),
      /feature "x": domain/,
    ],
    [
      "feature with a one-word summary",
      () => defineFeature({ domain: "notes", name: "x", summary: "Short" }),
      /summary/,
    ],
    [
      "feature with a field the contract does not know",
      () =>
        defineFeature({
          domain: "notes",
          name: "x",
          summary: "Long enough summary.",
          extra: 1,
        } as never),
      /extra/,
    ],
    [
      "service with no operations",
      () => defineService({ name: "x", operations: {} }),
      /declares no operations/,
    ],
    [
      "service with a bare function as an operation",
      () => defineService({ name: "x", operations: { get: async () => 1 } }),
      /operation "get" was not built with operation\(\)/,
    ],
    [
      "util with no examples",
      () => defineUtil({ name: "shout", fn: (text: string) => text, examples: [] }),
      /examples/,
    ],
    [
      "util with a name that is not camelCase",
      () => defineUtil({ name: "Shout", fn: () => 1, examples: [{ args: [], returns: 1 }] }),
      /name/,
    ],
    [
      "hook not named use...",
      () => defineHook({ name: "counter", use: () => 1 }),
      /hook "counter": name/,
    ],
    [
      "plugin with a slot that is not dotted",
      () => definePlugin({ name: "x", slot: "dashboard", contribute: () => 1 }),
      /slot/,
    ],
    [
      "plugin with a fractional order",
      () => definePlugin({ name: "x", slot: "a.b", order: 1.5, contribute: () => 1 }),
      /order/,
    ],
    [
      "ui with a lowercase name",
      () => defineUi({ name: "card", props: type({}), render: () => null, examples: [{}] }),
      /name/,
    ],
    [
      "ui with no examples",
      () => defineUi({ name: "Card", props: type({}), render: () => null, examples: [] }),
      /examples/,
    ],
    [
      "ui whose own example breaks its props schema",
      () =>
        defineUi({
          name: "Card",
          props: type({ text: "string" }),
          render: () => null,
          examples: [{ text: 1 } as never],
        }),
      /ui "Card": props rejected: text/,
    ],
  ];
  it.each(cases)("%s", (_label, build, reason) => {
    expect(build).toThrow(ContractError);
    expect(build).toThrow(reason);
  });
});

describe("contracts: a service validates both directions", () => {
  it("runs with valid input and returns the checked result", async () => {
    await expect(good.service.operations.add({ text: "milk" })).resolves.toEqual({
      id: "1",
      text: "milk",
    });
  });

  it("rejects bad input before the work runs", async () => {
    const before = store.length;
    await expect(good.service.operations.add({ text: "" })).rejects.toThrow(/input rejected: text/);
    expect(store.length).toBe(before);
  });

  it("rejects its own output when the work returns the wrong shape", async () => {
    await expect(good.service.operations.broken({ text: "x" })).rejects.toThrow(
      /output rejected: id/,
    );
  });
});

describe("contracts: a ui unit checks props, then renders and reacts", () => {
  it("draws valid props and calls back on a click", () => {
    let removed = 0;
    render(<good.ui.Component text="Buy milk" onRemove={() => removed++} />);
    fireEvent.click(screen.getByRole("button", { name: "Buy milk" }));
    expect(removed).toBe(1);
  });

  it("throws instead of drawing props that break the schema", () => {
    expect(() => good.ui.Component({ text: "", onRemove: () => {} })).toThrow(
      /ui "NoteCard": props rejected: text/,
    );
  });
});
