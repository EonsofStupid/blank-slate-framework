// The progress kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Progress } from "@/lib/coldlight/components";
import { shareOf } from "@/lib/coldlight/components/progress";

const amount = (container: HTMLElement) =>
  (container.firstElementChild as HTMLElement).style.getPropertyValue("--cl-progress-amount");

describe("coldlight: progress", () => {
  it("is a progressbar named by its visible label, carrying its value and range", () => {
    const { container } = render(<Progress label="Uploading" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).toHaveAttribute("data-cl-part", "track");
    expect(container.firstElementChild).toHaveAttribute("data-cl-component", "progress");
    expect(amount(container)).toBe("0.4");
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill).toHaveAttribute("data-cl-part", "fill");
    expect(fill).toHaveAttribute("data-mode", "determinate");
  });

  it("reads its value text in place of the number", () => {
    render(<Progress label="Copying" value={3} max={8} valueText="3 of 8 files" />);
    const bar = screen.getByRole("progressbar", { name: "Copying" });
    expect(bar).toHaveAttribute("aria-valuetext", "3 of 8 files");
    expect(bar).toHaveAttribute("aria-valuemax", "8");
  });

  it("carries no value when nobody knows how far along it is, and says it is busy", () => {
    render(<Progress label="Waiting" />);
    const bar = screen.getByRole("progressbar", { name: "Waiting" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).not.toHaveAttribute("aria-valuetext");
    expect(bar).toHaveAttribute("aria-busy", "true");
    expect(bar.firstElementChild).toHaveAttribute("data-mode", "indeterminate");
  });

  it("keeps the share between none and all", () => {
    const { container } = render(<Progress label="Over" value={140} />);
    expect(amount(container)).toBe("1");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(shareOf(-5, 0, 10)).toBe(0);
    expect(shareOf(5, 0, 0)).toBe(0);
  });

  it("refuses a missing label and a negative value", () => {
    expect(() => render(<Progress label="" value={1} />)).toThrow(/props rejected/);
    expect(() => render(<Progress label="x" value={-1} />)).toThrow(/props rejected/);
  });
});
