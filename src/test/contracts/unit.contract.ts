// The contract suite every unit must pass, by kind. Running it against a module's exports is
// what "aligned to the base file" means: registering a unit is enough to put it under test.
import { render } from "@testing-library/react";
import { type } from "arktype";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import {
  ContractError,
  type Feature,
  type Hook,
  isUnit,
  KINDS,
  type Plugin,
  type Service,
  type Ui,
  type Unit,
  type Util,
} from "@/core/contracts";

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

function describeFeature(unit: Feature) {
  it("names its domain and itself as folder names, with a real summary", () => {
    expect(unit.domain).toMatch(KEBAB);
    expect(unit.name).toMatch(KEBAB);
    expect(unit.summary.trim().length).toBeGreaterThanOrEqual(10);
  });
}

function describeService(unit: Service<Record<string, (input: unknown) => Promise<unknown>>>) {
  it("declares at least one operation and names itself as a folder name", () => {
    expect(unit.name).toMatch(KEBAB);
    expect(Object.keys(unit.operations).length).toBeGreaterThan(0);
  });

  it.each(Object.keys(unit.operations))(
    "operation %s rejects input that is not its schema",
    async (key) => {
      const call = unit.operations[key];
      // A symbol is valid input for no schema a service can declare.
      await expect(call?.(Symbol("not input"))).rejects.toBeInstanceOf(ContractError);
    },
  );
}

function describeUtil(unit: Util<unknown[], unknown>) {
  it("returns what each example says, every time, without changing its arguments", () => {
    expect(unit.examples.length).toBeGreaterThan(0);
    for (const example of unit.examples) {
      const before = structuredClone(example.args);
      expect(unit.fn(...example.args)).toEqual(example.returns);
      expect(unit.fn(...example.args)).toEqual(example.returns);
      expect(example.args).toEqual(before);
    }
  });
}

function describeHook(unit: Hook<unknown[], unknown>) {
  it("is named the way React expects a hook to be named", () => {
    expect(unit.name).toMatch(/^use[A-Z]/);
    expect(typeof unit.use).toBe("function");
  });
}

function describePlugin(unit: Plugin<unknown>) {
  it("targets a dotted slot with a whole-number order and contributes something", () => {
    expect(unit.slot).toMatch(/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)+$/);
    expect(Number.isInteger(unit.order)).toBe(true);
    expect(unit.contribute()).toBeDefined();
  });
}

function describeUi(unit: Ui<Record<string, unknown>>) {
  it("renders every example it ships", () => {
    expect(unit.examples.length).toBeGreaterThan(0);
    for (const example of unit.examples) {
      const view = render(createElement(unit.Component, example));
      expect(view.container.innerHTML).not.toBe("");
      view.unmount();
    }
  });

  it("refuses props that are not its schema instead of drawing them", () => {
    const bad = { __not_props__: true } as Record<string, unknown>;
    // A schema with no required props accepts this; there is then nothing to refuse.
    if (!(unit.props(bad) instanceof type.errors)) return;
    expect(() => unit.Component(bad)).toThrow(ContractError);
  });
}

/** Runs the suite for one unit. Throws at collection time if the value is not a real unit. */
export function describeUnitContract(label: string, unit: unknown) {
  describe(`${label} contract`, () => {
    it("was built by its define function and is read-only", () => {
      expect(isUnit(unit)).toBe(true);
      expect(Object.isFrozen(unit)).toBe(true);
      expect(KINDS).toContain((unit as Unit).kind);
    });
    if (!isUnit(unit)) return;
    if (unit.kind === "feature") describeFeature(unit as Feature);
    if (unit.kind === "service") describeService(unit as never);
    if (unit.kind === "util") describeUtil(unit as never);
    if (unit.kind === "hook") describeHook(unit as never);
    if (unit.kind === "plugin") describePlugin(unit as never);
    if (unit.kind === "ui") describeUi(unit as never);
  });
}

/** The units a module exports, by export name. */
export function unitsOf(module: Record<string, unknown>): [string, Unit][] {
  return Object.entries(module).filter((entry): entry is [string, Unit] => isUnit(entry[1]));
}

/** Puts every unit a module exports under its kind's suite. */
export function describeModuleContracts(label: string, module: Record<string, unknown>) {
  for (const [name, unit] of unitsOf(module)) describeUnitContract(`${label} ${name}`, unit);
}
