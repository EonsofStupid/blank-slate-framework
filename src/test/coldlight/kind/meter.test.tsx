// The meter kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Meter } from "@/lib/coldlight/components";
import { standingOf } from "@/lib/coldlight/components/meter";

describe("coldlight: meter", () => {
  it("is a meter named by its visible label, carrying its value and range", () => {
    const { container } = render(<Meter label="Disk used" value={72} valueText="72% used" />);
    const meter = screen.getByRole("meter", { name: "Disk used" });
    expect(meter).toHaveAttribute("aria-valuenow", "72");
    expect(meter).toHaveAttribute("aria-valuetext", "72% used");
    expect(container.firstElementChild).toHaveAttribute("data-cl-component", "meter");
    expect(
      (container.firstElementChild as HTMLElement).style.getPropertyValue("--cl-meter-amount"),
    ).toBe("0.72");
  });

  it("draws good, fair and poor by the HTML meter's rule", () => {
    const disk = { min: 0, max: 100, low: 50, high: 80, optimum: 0 };
    expect(standingOf({ ...disk, value: 30 })).toBe("good");
    expect(standingOf({ ...disk, value: 72 })).toBe("fair");
    expect(standingOf({ ...disk, value: 93 })).toBe("poor");
    expect(standingOf({ min: 0, max: 10, value: 3 })).toBe("good");
    render(<Meter label="Full" value={93} {...disk} />);
    expect(screen.getByRole("meter").firstElementChild).toHaveAttribute("data-standing", "poor");
  });

  it("holds the value inside its range", () => {
    render(<Meter label="Out" value={140} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
  });
});
