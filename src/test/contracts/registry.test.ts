// Puts every unit of every registered feature under its kind's suite. The registries are
// generated, so adding a feature folder is enough to bring it under test. The app's own
// registry is empty today; the fixture registry proves the wiring with one unit of each kind.
import { describe, expect, it } from "vitest";
import { registry as appRegistry } from "@/domain/registry.gen";
import { registry as appServerRegistry } from "@/domain/registry.gen.server";
import { registry as fixtureRegistry } from "@/test/fixtures/domain/registry.gen";
import { registry as fixtureServerRegistry } from "@/test/fixtures/domain/registry.gen.server";

import { describeModuleContracts, unitsOf } from "./unit.contract";

type Modules = Record<string, Record<string, unknown>>;

function describeRegistry(label: string, client: Modules, server: Modules) {
  for (const [key, module] of Object.entries(client)) {
    describe(`${label} ${key}`, () => {
      it("has a manifest that names the folder it lives in", () => {
        const [domain, name] = key.split("/");
        const { feature } = module;
        expect(feature).toMatchObject({ kind: "feature", domain, name });
      });
    });
    describeModuleContracts(`${label} ${key}`, module);
  }
  for (const [key, module] of Object.entries(server)) {
    describeModuleContracts(`${label} ${key} (server)`, module);
    describe(`${label} ${key} (server)`, () => {
      it("belongs to a registered feature", () => {
        expect(Object.keys(client)).toContain(key);
      });
    });
  }
}

describeRegistry("app", appRegistry, appServerRegistry);
describeRegistry("fixture", fixtureRegistry, fixtureServerRegistry);

describe("fixture registry", () => {
  it("holds one feature with a unit of every kind, so no suite runs against nothing", () => {
    expect(Object.keys(fixtureRegistry)).toEqual(["catalog/item"]);
    const kinds = [
      ...unitsOf(fixtureRegistry["catalog/item"]),
      ...unitsOf(fixtureServerRegistry["catalog/item"]),
    ].map(([, unit]) => unit.kind);
    expect(kinds.sort()).toEqual(["feature", "hook", "plugin", "service", "ui", "util"]);
  });

  it("keeps server units out of the entry that is safe to import anywhere", () => {
    expect(unitsOf(fixtureRegistry["catalog/item"]).map(([, unit]) => unit.kind)).not.toContain(
      "service",
    );
    expect(Object.keys(fixtureServerRegistry["catalog/item"])).toEqual(["itemService"]);
  });
});
