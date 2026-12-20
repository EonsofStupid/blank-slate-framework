// The devtools overlay, whole chain: stage and role go in; the shortcut opens and closes it,
// only the tabs the role may see are drawn, arrows move between them, Escape closes it and
// focus goes back where it was. The tabs themselves are each drawn from their real sources.
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dependencyRegister,
  devtoolsOverlay,
  kindInspector,
  ruleBrowser,
  sectionInspector,
  stageRoutes,
  tokenBrowser,
} from "@/domain/devfactory";
import { RECIPES } from "@/lib/coldlight/generated/recipes";
import { SECTION_STYLES } from "@/lib/coldlight/generated/section-styles";
import pkg from "../../../package.json";

const Overlay = devtoolsOverlay.DevtoolsOverlay.Component;
const { ACCESS, TAB_IDS, TAB_TITLES } = devtoolsOverlay;

const shortcut = (init: Partial<KeyboardEventInit> = {}) =>
  fireEvent.keyDown(window, { code: "KeyQ", key: "Q", ctrlKey: true, shiftKey: true, ...init });
const overlay = () => screen.queryByRole("dialog", { name: "ColdLight devtools" });
const tabNames = () =>
  within(screen.getByRole("tablist", { name: "Devtools tabs" }))
    .getAllByRole("tab")
    .map((tab) => tab.textContent);

describe("devtools overlay: the shortcut", () => {
  it("opens on Ctrl+Shift+Q and closes on it again", () => {
    render(<Overlay stage="development" viewerRole="admin" />);
    expect(overlay()).toBeNull();
    shortcut();
    expect(overlay()).not.toBeNull();
    shortcut();
    expect(overlay()).toBeNull();
  });

  it("opens on Cmd+Shift+Q, and ignores Q without Shift, with Alt, or held down", () => {
    render(<Overlay stage="staging" viewerRole="editor" />);
    shortcut({ ctrlKey: false });
    expect(overlay()).toBeNull();
    shortcut({ shiftKey: false });
    shortcut({ altKey: true });
    shortcut({ repeat: true });
    expect(overlay()).toBeNull();
    shortcut({ ctrlKey: false, metaKey: true });
    expect(overlay()).not.toBeNull();
  });
});

describe("devtools overlay: stage and role", () => {
  it("never appears in production, whatever the role", () => {
    for (const role of ["admin", "editor", "anonymous"] as const) {
      const { unmount } = render(<Overlay stage="production" viewerRole={role} initialOpen />);
      shortcut();
      expect(overlay(), role).toBeNull();
      unmount();
    }
  });

  it("never appears for a role without permission", () => {
    render(<Overlay stage="development" viewerRole="anonymous" initialOpen />);
    shortcut();
    expect(overlay()).toBeNull();
  });

  it("shows each role only its own tabs, in strip order", () => {
    expect(ACCESS.admin).toEqual(TAB_IDS);
    for (const role of ["admin", "editor"] as const) {
      const { unmount } = render(<Overlay stage="development" viewerRole={role} initialOpen />);
      expect(tabNames(), role).toEqual(ACCESS[role].map((tab) => TAB_TITLES[tab]));
      unmount();
    }
    render(<Overlay stage="staging" viewerRole="editor" initialOpen />);
    expect(tabNames()).toEqual(["Tokens", "Kinds", "Section styles"]);
    for (const hidden of ["Rules", "Stage and routes", "Dependencies"])
      expect(screen.queryByRole("tab", { name: hidden })).toBeNull();
  });

  it("reads the role from cl_user_roles rows: admin outranks editor, anything else is nobody", () => {
    expect(devtoolsOverlay.roleFromRows.fn([{ role: "editor" }, { role: "admin" }])).toBe("admin");
    expect(devtoolsOverlay.roleFromRows.fn([{ role: "editor" }])).toBe("editor");
    expect(devtoolsOverlay.roleFromRows.fn([{ role: "superuser" }])).toBe("anonymous");
  });

  it("defaults to admin in development, previewable, and to nobody in staging until sign-in", () => {
    const { developmentRole } = devtoolsOverlay;
    expect(developmentRole.fn("development", null)).toBe("admin");
    expect(developmentRole.fn("development", "editor")).toBe("editor");
    expect(developmentRole.fn("staging", "admin")).toBe("anonymous");
  });
});

describe("devtools overlay: keyboard and focus", () => {
  afterEach(() => vi.restoreAllMocks());

  it("moves focus into the selected tab on open, between tabs with the arrows, Home and End", () => {
    render(<Overlay stage="development" viewerRole="admin" />);
    shortcut();
    const tabs = screen.getAllByRole("tab");
    const first = tabs[0] as HTMLElement;
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(tabs.filter((tab) => tab.getAttribute("tabindex") === "0")).toHaveLength(1);

    fireEvent.keyDown(first, { key: "ArrowRight" });
    const kinds = screen.getByRole("tab", { name: "Kinds" });
    expect(kinds).toHaveFocus();
    expect(kinds).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveAttribute("aria-labelledby", kinds.id);
    expect(kinds).toHaveAttribute("aria-controls", panel.id);

    fireEvent.keyDown(kinds, { key: "End" });
    expect(screen.getByRole("tab", { name: "Dependencies" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Tokens" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Dependencies" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Home" });
    expect(screen.getByRole("tab", { name: "Tokens" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to where it was", () => {
    render(
      <>
        <button type="button">Before</button>
        <Overlay stage="development" viewerRole="editor" />
      </>,
    );
    const before = screen.getByRole("button", { name: "Before" });
    before.focus();
    shortcut();
    expect(before).not.toHaveFocus();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Tokens" }), { key: "Escape" });
    expect(overlay()).toBeNull();
    expect(before).toHaveFocus();
  });

  it("returns focus on the Close button and on the shortcut too", () => {
    render(
      <>
        <button type="button">Before</button>
        <Overlay stage="development" viewerRole="admin" />
      </>,
    );
    const before = screen.getByRole("button", { name: "Before" });
    before.focus();
    shortcut();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(overlay()).toBeNull();
    expect(before).toHaveFocus();
    shortcut();
    shortcut();
    expect(before).toHaveFocus();
  });
});

describe("devtools overlay: the tabs draw their real sources", () => {
  it("Tokens: searches the generated manifest and copies a name or a variable", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<tokenBrowser.TokenBrowser.Component />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search tokens" }), {
      target: { value: "button accent background" },
    });
    const list = screen.getByRole("list", { name: "Tokens" });
    expect(within(list).getByRole("button", { name: "cl-button-accent-background" })).toBeTruthy();
    await act(async () => {
      fireEvent.click(
        within(list).getByRole("button", { name: "var(--cl-button-accent-background)" }),
      );
    });
    expect(writeText).toHaveBeenCalledWith("var(--cl-button-accent-background)");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Copied var(--cl-button-accent-background)",
    );
    expect(list).toHaveTextContent("component · color · tokens/component/button.json");
  });

  it("Kinds: lists every kind in the recipe registry with presets and shows its recipe JSON", () => {
    render(<kindInspector.KindInspector.Component initial="button" />);
    const table = screen.getByRole("table", { name: "Kinds and their recipes" });
    expect(within(table).getAllByRole("row")).toHaveLength(Object.keys(RECIPES).length + 1);
    expect(within(table).getByRole("cell", { name: /accent \(tone=accent\)/ })).toBeTruthy();
    expect(document.querySelector("pre")?.textContent).toContain('"component": "button"');
  });

  it("Rules: lists the registry with fix text and says when the dev server has no findings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response("", { status: 404 }))),
    );
    render(<ruleBrowser.RuleBrowser.Component />);
    const rules = screen.getByRole("list", { name: "Rules" });
    expect(within(rules).getByText("RF001")).toBeTruthy();
    expect(within(rules).getAllByText(/^Fix: /).length).toBeGreaterThan(30);
    expect(await screen.findByText(/served by the dev server only/)).toBeTruthy();
    vi.unstubAllGlobals();
  });

  it("Section styles: draws a sample in every style with the tokens its file sets", () => {
    render(<sectionInspector.SectionInspector.Component />);
    for (const style of SECTION_STYLES) {
      const region = screen.getByRole("region", { name: `${style} section` });
      expect(region).toHaveAttribute("data-cl-section-style", style);
      expect(within(region).getByRole("table", { name: `Tokens ${style} sets` })).toBeTruthy();
    }
  });

  it("Stage and routes: shows the stage, the setting and every route, marking developer screens", () => {
    render(
      <stageRoutes.StageRoutes.Component
        stage="staging"
        setting="staging"
        developerScreens
        viewerRole="editor"
        routes={["/", "/dev/", "/dev/kinds"]}
      />,
    );
    const routes = screen.getByRole("table", { name: "Routes" });
    expect(within(routes).getByRole("cell", { name: "/dev/kinds" })).toBeTruthy();
    expect(
      within(routes).getAllByRole("cell", { name: "developers (not in production)" }),
    ).toHaveLength(2);
    expect(
      within(screen.getByRole("table", { name: "Stage" })).getByRole("cell", { name: "editor" }),
    ).toBeTruthy();
  });

  it("Dependencies: reads every package of the generated register", () => {
    render(<dependencyRegister.DependencyRegister.Component />);
    const table = screen.getByRole("table", { name: "Dependencies" });
    const listed = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(within(table).getAllByRole("row")).toHaveLength(listed.length + 1);
    const row = within(table).getByRole("cell", { name: "jotai" }).closest("tr") as HTMLElement;
    expect(within(row).getByRole("cell", { name: "src/adapters/state/" })).toBeTruthy();
  });
});
