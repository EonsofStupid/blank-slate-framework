// The developer frame, whole chain: the feature registry goes in, the navigation comes out,
// the current screen is marked, and the side panel opens and closes for every screen at once.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { devFrame } from "@/domain/devfactory";
import { registry } from "@/domain/registry.gen";

const DevFrame = devFrame.DevFrame.Component;
const DevIndex = devFrame.DevIndex.Component;
const screens = devFrame.screensOf.fn(registry);

describe("dev frame: screens from the registry", () => {
  it("lists every devfactory feature that exports a screen, with its own summary", () => {
    // Not every devfactory feature is a screen (the overlay's tabs are not), so narrow first.
    const withScreen = Object.values(registry).flatMap((module) =>
      "screen" in module ? [module] : [],
    );
    expect(screens).toHaveLength(withScreen.length);
    for (const module of withScreen) {
      const found = screens.find((entry) => entry.path === module.screen.path);
      expect(found).toEqual({
        path: module.screen.path,
        title: module.screen.title,
        summary: module.feature.summary,
      });
    }
    expect(screens.map((entry) => entry.path)).toEqual(
      [...screens.map((entry) => entry.path)].sort(),
    );
  });

  it("refuses a screen whose path is not under /dev", () => {
    expect(() =>
      devFrame.screensOf.fn({
        "devfactory/x": {
          feature: { domain: "devfactory", summary: "Wrong place." },
          screen: { path: "/admin", title: "X" },
        },
      }),
    ).toThrow(/path/);
  });
});

describe("dev frame: the frame", () => {
  const frame = (current: string) =>
    render(
      <DevFrame screens={screens} current={current} stage="staging">
        <p>Screen body</p>
      </DevFrame>,
    );

  it("draws one navigation link per screen plus the site and the showcase, and marks the current one", () => {
    frame("/dev/kinds");
    const nav = within(screen.getByRole("navigation", { name: "Developer screens" }));
    const links = nav.getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["The site", "/"],
      ["Showcase", "/dev/showcase"],
      ...screens.map((entry) => [entry.title, entry.path]),
    ]);
    const current = links.filter((link) => link.getAttribute("aria-current") === "page");
    expect(current.map((link) => link.textContent)).toEqual(["Kinds"]);
    expect(screen.getByRole("main")).toHaveTextContent("Screen body");
  });

  it("shows the current screen's summary and the stage in the side panel", () => {
    frame("/dev/hues");
    const panel = within(screen.getByRole("complementary", { name: "About this screen" }));
    const hues = screens.find((entry) => entry.path === "/dev/hues");
    expect(panel.getByRole("heading", { name: "Hue lab" })).toBeInTheDocument();
    expect(panel.getByText(hues?.summary ?? "missing")).toBeInTheDocument();
    expect(panel.getByText("Stage: staging")).toBeInTheDocument();
  });

  it("closes the side panel for every screen at once, and opens it again", () => {
    const first = frame("/dev/hues");
    fireEvent.click(screen.getByRole("button", { name: "Hide panel" }));
    expect(screen.queryByRole("complementary")).toBeNull();
    first.unmount();

    // Another screen, drawn afresh: the panel is still closed, because the state is global.
    frame("/dev/sections");
    expect(screen.queryByRole("complementary")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show panel" }));
    expect(
      within(screen.getByRole("complementary")).getByRole("heading", { name: "Section styles" }),
    ).toBeInTheDocument();
  });
});

describe("dev frame: the overview", () => {
  it("draws a card with a working link for every screen but itself", () => {
    render(<DevIndex screens={screens} />);
    const others = screens.filter((entry) => entry.path !== "/dev");
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(others.length);
    for (const entry of others) {
      const card = within(screen.getByRole("article", { name: entry.title }));
      expect(card.getByText(entry.summary)).toBeInTheDocument();
      expect(card.getByRole("link", { name: `Open ${entry.title}` })).toHaveAttribute(
        "href",
        entry.path,
      );
    }
  });
});
