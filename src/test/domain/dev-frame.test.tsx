// The developer frame, whole chain: the feature registry goes in, the navigation comes out,
// the current screen is marked, and the rail and the side panel keep one state for every screen.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { devFrame } from "@/domain/devfactory";
import { registry } from "@/domain/registry.gen";
import { resetFrameState } from "@/lib/coldlight/primitives";

const DevFrame = devFrame.DevFrame.Component;
const DevIndex = devFrame.DevIndex.Component;
const screens = devFrame.screensOf.fn(registry);

describe("dev frame: screens from the registry", () => {
  it("lists every devfactory feature that exports a screen, with its own summary", () => {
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
  beforeEach(() => {
    resetFrameState();
    window.localStorage.clear();
  });
  /** The words of a rail link: its label, without the mark drawn before it. */
  const label = (link: HTMLElement) => link.lastElementChild?.textContent;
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
    expect(links.map((link) => [label(link), link.getAttribute("href")])).toEqual([
      ["The site", "/"],
      ["Showcase", "/dev/showcase"],
      ...screens.map((entry) => [entry.title, entry.path]),
    ]);
    const current = links.filter((link) => link.getAttribute("aria-current") === "page");
    expect(current.map(label)).toEqual(["Kinds"]);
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

  it("shrinks the rail to marks for every screen at once, and keeps the choice in the browser", () => {
    const first = frame("/dev/hues");
    expect(screen.getByRole("navigation")).toHaveAttribute("data-mode", "full");
    fireEvent.click(screen.getByRole("button", { name: "Icons only" }));
    expect(screen.getByRole("navigation")).toHaveAttribute("data-mode", "icons");
    // Every link is still named for a screen reader, though only its mark is on screen.
    expect(screen.getByRole("link", { name: "Hue lab" })).toHaveAttribute("aria-current", "page");
    first.unmount();

    frame("/dev/sections");
    expect(screen.getByRole("navigation")).toHaveAttribute("data-mode", "icons");
    expect(JSON.parse(window.localStorage.getItem("cl-frame") ?? "null")).toEqual({
      railMode: "icons",
      panelOpen: true,
    });
    fireEvent.click(screen.getByRole("button", { name: "Show labels" }));
    expect(screen.getByRole("navigation")).toHaveAttribute("data-mode", "full");
  });

  it("draws a bottom bar that counts the screens", () => {
    frame("/dev");
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      `${screens.length} developer screens. Off in production.`,
    );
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
