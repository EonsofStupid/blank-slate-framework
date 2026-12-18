// @vitest-environment node
// Proves the domain and contract rules against real files, using the project's real pattern
// from fitness.config.json: a well-formed domain passes, and each way of breaking the pattern
// makes exactly the matching rule fire.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { type Config, runFitness } from "../../../devtools/fitness";

const real = JSON.parse(readFileSync("fitness.config.json", "utf8")) as Config;
const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

const unit = (name: string, factory: string) =>
  `import { ${factory} } from "@/core/contracts";\nexport const ${name} = ${factory}({});\n`;

/** Two domains: billing (invoice, payment) and people (profile). */
const VALID: Record<string, string> = {
  "src/domain/README.md": "# Domains\n",
  "src/domain/registry.gen.ts":
    'import { feature } from "./billing/invoice/feature";\nexport const features = [feature];\n',
  "src/domain/billing/AGENTS.md": "# Rules\n",
  "src/domain/billing/README.md": "# Billing\n",
  "src/domain/billing/index.ts":
    'export * as invoice from "./invoice";\nexport * as payment from "./payment";\n',
  "src/domain/billing/index.server.ts": 'export * as invoice from "./invoice/index.server";\n',
  "src/domain/billing/invoice/README.md": "# Invoice\n",
  "src/domain/billing/invoice/feature.ts": unit("feature", "defineFeature"),
  "src/domain/billing/invoice/schema.ts": "export const Invoice = 1;\n",
  "src/domain/billing/invoice/index.ts": 'export * from "./feature";\nexport * from "./schema";\n',
  "src/domain/billing/invoice/index.server.ts": 'export * from "./invoice.server";\n',
  "src/domain/billing/invoice/invoice.server.ts": `import { Invoice } from "./schema";\n${unit("invoiceService", "defineService")}export const x = Invoice;\n`,
  "src/domain/billing/invoice/hooks.ts": unit("useInvoice", "defineHook"),
  "src/domain/billing/invoice/utils.ts": unit("formatTotal", "defineUtil"),
  "src/domain/billing/invoice/plugin.ts": unit("invoicePlugin", "definePlugin"),
  "src/domain/billing/invoice/ui/InvoiceCard.tsx": `import { useInvoice } from "../hooks";\n${unit("InvoiceCard", "defineUi")}export const y = useInvoice;\n`,
  "src/domain/billing/payment/README.md": "# Payment\n",
  "src/domain/billing/payment/feature.ts": unit("feature", "defineFeature"),
  "src/domain/billing/payment/schema.ts":
    'import { Invoice } from "../invoice";\nexport const Payment = Invoice;\n',
  "src/domain/billing/payment/index.ts": 'export * from "./feature";\nexport * from "./schema";\n',
  "src/domain/people/AGENTS.md": "# Rules\n",
  "src/domain/people/README.md": "# People\n",
  "src/domain/people/index.ts": 'export * as profile from "./profile";\n',
  "src/domain/people/profile/README.md": "# Profile\n",
  "src/domain/people/profile/feature.ts": unit("feature", "defineFeature"),
  "src/domain/people/profile/schema.ts":
    'import { invoice } from "@/domain/billing";\nexport const Profile = invoice;\n',
  "src/domain/people/profile/index.ts": 'export * from "./feature";\nexport * from "./schema";\n',
  "src/routes/invoices.tsx":
    'import { invoice } from "@/domain/billing";\nimport { features } from "@/domain/registry.gen";\nexport const z = [invoice, features];\n',
  "src/lib/invoices.functions.ts":
    'import { invoice } from "@/domain/billing/index.server";\nexport const s = invoice;\n',
  "src/test/invoice.test.ts":
    'import { Invoice } from "@/domain/billing/invoice/schema";\nexport const t = Invoice;\n',
};

function project(changes: Record<string, string | null> = {}) {
  const root = mkdtempSync(join(tmpdir(), "fitness-domain-"));
  roots.push(root);
  if (!real.domain) throw new Error("fitness.config.json has no domain section");
  const config: Config = {
    ignore: real.ignore,
    // The knowledge-base rules have their own tests; here they are given nothing to check.
    kb: { ...real.kb, required: [], exclude: [""] },
    domain: { ...real.domain, roots: ["src/domain"] },
  };
  const files = { ...VALID, ...changes, "fitness.config.json": JSON.stringify(config) };
  for (const [path, text] of Object.entries(files)) {
    if (text === null) continue;
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  const result = runFitness({ cwd: root, committed: () => "new" });
  return result.findings.map((finding) => `${finding.ruleId} ${finding.file}:${finding.line}`);
}

describe("fitness: a well-formed domain tree", () => {
  it("passes with every kind of unit file, both entries and imports through entries", () => {
    expect(project()).toEqual([]);
  });

  it("uses the pattern the plan describes", () => {
    expect(real.domain?.roots).toContain("src/domain");
    expect(real.domain?.feature.required).toEqual([
      "README.md",
      "feature.ts",
      "schema.ts",
      "index.ts",
    ]);
    expect(real.domain?.domain.required).toEqual(["AGENTS.md", "README.md", "index.ts"]);
    expect(real.domain?.define.map((rule) => rule.factory).sort()).toEqual([
      "defineFeature",
      "defineHook",
      "definePlugin",
      "defineService",
      "defineUi",
      "defineUtil",
    ]);
  });
});

describe("fitness: domain/shape", () => {
  it.each([
    [
      "a domain without its AGENTS.md",
      { "src/domain/people/AGENTS.md": null },
      "src/domain/people/AGENTS.md",
    ],
    [
      "a domain without its entry",
      { "src/domain/people/index.ts": null },
      "src/domain/people/index.ts",
    ],
    [
      "a feature without its manifest",
      { "src/domain/people/profile/feature.ts": null },
      "src/domain/people/profile/feature.ts",
    ],
    [
      "a feature without its schema file",
      { "src/domain/billing/payment/schema.ts": null },
      "src/domain/billing/payment/schema.ts",
    ],
    [
      "a feature without its README",
      { "src/domain/people/profile/README.md": null },
      "src/domain/people/profile/README.md",
    ],
    [
      "a file the pattern does not know",
      { "src/domain/people/profile/helpers.ts": "export const h = 1;\n" },
      "src/domain/people/profile/helpers.ts",
    ],
    [
      "a service named for another feature",
      { "src/domain/people/profile/invoice.server.ts": unit("s", "defineService") },
      "src/domain/people/profile/invoice.server.ts",
    ],
    [
      "a folder the pattern does not know",
      { "src/domain/people/profile/components/A.tsx": "export const a = 1;\n" },
      "src/domain/people/profile/components",
    ],
    [
      "a folder inside ui/",
      { "src/domain/billing/invoice/ui/parts/Row.tsx": unit("Row", "defineUi") },
      "src/domain/billing/invoice/ui/parts",
    ],
    [
      "a loose file in a domain",
      { "src/domain/people/notes.ts": "export const n = 1;\n" },
      "src/domain/people/notes.ts",
    ],
    [
      "a loose file in the root",
      { "src/domain/helpers.ts": "export const n = 1;\n" },
      "src/domain/helpers.ts",
    ],
    [
      "a feature folder that is not kebab-case",
      {
        "src/domain/people/userProfile/README.md": "# X\n",
        "src/domain/people/userProfile/feature.ts": unit("feature", "defineFeature"),
        "src/domain/people/userProfile/schema.ts": "export const a = 1;\n",
        "src/domain/people/userProfile/index.ts": "export {};\n",
      },
      "src/domain/people/userProfile",
    ],
  ])("fires for %s", (_label, changes, file) => {
    expect(project(changes)).toEqual([`domain/shape ${file}:1`]);
  });

  it("fires when the domain root itself is missing", () => {
    const none = Object.fromEntries(
      Object.keys(VALID)
        .filter((path) => path.startsWith("src/domain/"))
        .map((path) => [path, null]),
    );
    expect(
      project({
        ...none,
        "src/routes/invoices.tsx": "export const z = 1;\n",
        "src/lib/invoices.functions.ts": "export const s = 1;\n",
        "src/test/invoice.test.ts": "export const t = 1;\n",
      }),
    ).toEqual(["domain/shape src/domain:1"]);
  });
});

describe("fitness: domain/entry", () => {
  it.each([
    [
      "a route reaching into a feature by alias",
      "src/routes/invoices.tsx",
      'import { Invoice } from "@/domain/billing/invoice/schema";\nexport const z = Invoice;\n',
      1,
    ],
    [
      "a route importing a feature entry instead of the domain entry",
      "src/routes/invoices.tsx",
      'import { Invoice } from "@/domain/billing/invoice";\nexport const z = Invoice;\n',
      1,
    ],
    [
      "a helper reaching in by relative path",
      "src/lib/invoices.functions.ts",
      '\nimport { Invoice } from "../domain/billing/invoice/schema";\nexport const s = Invoice;\n',
      2,
    ],
    [
      "another domain reaching in by relative path",
      "src/domain/people/profile/schema.ts",
      'import { Invoice } from "../../billing/invoice/schema";\nexport const Profile = Invoice;\n',
      1,
    ],
    [
      "a sibling feature reaching past the feature entry",
      "src/domain/billing/payment/schema.ts",
      'import { Invoice } from "../invoice/schema";\nexport const Payment = Invoice;\n',
      1,
    ],
    [
      "a dynamic import reaching in",
      "src/routes/invoices.tsx",
      'export const z = () => import("@/domain/billing/invoice/hooks");\n',
      1,
    ],
    [
      "a re-export reaching in",
      "src/lib/invoices.functions.ts",
      'export * from "@/domain/billing/invoice/invoice.server";\n',
      1,
    ],
  ])("fires for %s", (_label, file, code, line) => {
    expect(project({ [file]: code })).toEqual([`domain/entry ${file}:${line}`]);
  });

  it("lets a feature import its own files, and tests import anything", () => {
    expect(
      project({
        "src/domain/billing/invoice/hooks.ts": `import { Invoice } from "./schema";\n${unit("useInvoice", "defineHook")}export const i = Invoice;\n`,
      }),
    ).toEqual([]);
    expect(
      project({
        "src/test/deep.test.ts":
          'import { useInvoice } from "../domain/billing/invoice/hooks";\nexport const t = useInvoice;\n',
      }),
    ).toEqual([]);
  });
});

describe("fitness: contract/define", () => {
  it.each([
    [
      "a manifest that is a plain object",
      "src/domain/people/profile/feature.ts",
      'export const feature = { name: "profile" };\n',
    ],
    [
      "a manifest exported under another name",
      "src/domain/people/profile/feature.ts",
      unit("profileFeature", "defineFeature"),
    ],
    [
      "a service that is a plain object",
      "src/domain/billing/invoice/invoice.server.ts",
      "export const invoiceService = { list: async () => [] };\n",
    ],
    [
      "a hook that is a plain function",
      "src/domain/billing/invoice/hooks.ts",
      "export function useInvoice() {\n  return 1;\n}\n",
    ],
    [
      "a util built with the wrong define function",
      "src/domain/billing/invoice/utils.ts",
      unit("formatTotal", "defineHook"),
    ],
    [
      "a plugin that is a plain object",
      "src/domain/billing/invoice/plugin.ts",
      "export const invoicePlugin = {};\n",
    ],
    [
      "a component that is a plain function",
      "src/domain/billing/invoice/ui/InvoiceCard.tsx",
      "export function InvoiceCard() {\n  return null;\n}\n",
    ],
  ])("fires for %s", (_label, file, code) => {
    expect(project({ [file]: code })).toEqual([`contract/define ${file}:1`]);
  });
});

describe("fitness: this repository", () => {
  it("has no domain or contract findings", () => {
    const findings = runFitness({ cwd: process.cwd() }).findings;
    expect(findings.filter((finding) => !finding.ruleId.startsWith("kb/"))).toEqual([]);
  });
});
