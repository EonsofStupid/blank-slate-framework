// Accessibility smoke check: axe-core run against every example of every ColdLight kind, as
// /dev/kinds draws them. It finds missing names, broken references, wrong roles and states,
// and invalid nesting. It cannot judge colour contrast (jsdom does not lay out or paint) or
// whether a page has landmarks (a single component is not a page); those two rules are off,
// and contrast is checked by the palette's own rule, RF200.
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { UNITS } from "@/lib/coldlight/components";
import { UNITS as PATTERNS } from "@/lib/coldlight/patterns";

const OPTIONS: axe.RunOptions = {
  rules: {
    "color-contrast": { enabled: false },
    region: { enabled: false },
  },
  resultTypes: ["violations"],
};

interface Unit {
  name: string;
  examples: readonly unknown[];
  Component: (props: never) => unknown;
}

const cases = [...Object.values(UNITS), ...Object.values(PATTERNS)].flatMap((unit) => {
  const { name, examples } = unit as unknown as Unit;
  return examples.map((example, index) => [`${name} example ${index + 1}`, unit, example] as const);
});

/** Each violation as one line: the rule, and the elements it was found on. */
const describeViolations = (results: axe.AxeResults) =>
  results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.target.join(" ")).join(", ")})`,
  );

describe("accessibility: every kind's examples pass axe", () => {
  afterEach(cleanup);

  it.each(cases)("%s", async (_, unit, example) => {
    const { Component } = unit as unknown as { Component: (props: object) => ReactNode };
    const view = render(<Component {...(example as object)} />);
    const results = await axe.run(view.container, OPTIONS);
    expect(describeViolations(results)).toEqual([]);
  });
});
