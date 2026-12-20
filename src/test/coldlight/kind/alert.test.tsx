// The alert kind, whole chain: props in, what is drawn and what a screen reader is told. Every
// kind also passes the shared conformance suite in src/test/coldlight/conformance.test.tsx.
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Alert } from "@/lib/coldlight/components";

describe("coldlight: alert", () => {
  it("is a status region with its title, its message and its tone", () => {
    render(
      <Alert title="Build failed" tone="danger">
        It stopped at RF300.
      </Alert>,
    );
    const alert = screen.getByRole("status");
    expect(alert).toHaveAttribute("data-cl-component", "alert");
    expect(alert).toHaveAttribute("data-tone", "danger");
    expect(within(alert).getByText("Build failed")).toHaveAttribute("data-cl-part", "title");
    expect(within(alert).getByText("It stopped at RF300.")).toHaveAttribute("data-cl-part", "body");
    expect(alert).not.toHaveAttribute("tabindex");
  });

  it("is an information callout by default, with no title unless given one", () => {
    render(<Alert>Runs nightly.</Alert>);
    const alert = screen.getByRole("status");
    expect(alert).toHaveAttribute("data-tone", "info");
    expect(alert.querySelector('[data-cl-part="title"]')).toBeNull();
  });
});
