// The magazine's screens, whole chain: the demo content goes through the content service into
// the public page, and what an editor types and presses comes out of the admin forms as the
// change that would be saved.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { admin, site } from "@/domain/cms";
import { content } from "@/domain/cms/content/content.server";
import { provideDb } from "@/lib/db.server";

import { createPgliteDbAdapter } from "../adapters/postgres.harness";

const SitePage = site.SitePage.Component;
const editor = { userId: "u1", email: "ed@example.com", roles: ["editor"], token: "t" };

beforeAll(() => provideDb(createPgliteDbAdapter({ seed: true })));
afterAll(() => provideDb(undefined));

describe("the public page", () => {
  it("draws the front page's sections in order, each inside the style its layout row names", async () => {
    const page = await content.operations.page({ type: "home" });
    render(<SitePage page={page} />);
    const sections = screen.getAllByRole("region");
    expect(
      sections.map((s) => [s.getAttribute("aria-label"), s.getAttribute("data-cl-section-style")]),
    ).toEqual([
      ["Top stories", "retro"],
      ["Latest", null],
      ["News", "flat"],
      ["Food", "glass"],
      ["Outdoors", "flat"],
    ]);
    const top = within(screen.getByRole("region", { name: "Top stories" }));
    expect(top.getAllByRole("article")).toHaveLength(3);
    expect(
      top.getByRole("link", { name: "Oyster season opens two weeks early" }).getAttribute("href"),
    ).toBe("/posts/oyster-season-opens-early");
    expect(top.getAllByRole("link", { name: "News" })[0]?.getAttribute("href")).toBe(
      "/category/news",
    );
    const menu = within(screen.getByRole("navigation", { name: "Main menu" }));
    expect(menu.getByRole("link", { name: "Food" }).getAttribute("href")).toBe("/category/food");
  });

  it("draws a post's headline, text, tags and custom fields", async () => {
    const page = await content.operations.page({ type: "post", slug: "crab-cakes-ranked" });
    render(<SitePage page={page} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Eleven crab cakes, ranked");
    expect(screen.getByRole("heading", { name: "What happens next" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "By Priya Nair" }).getAttribute("href")).toBe(
      "/author/priya-nair",
    );
    const details = within(screen.getByRole("region", { name: "Story details" }));
    expect(details.getByText("Opinion")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Weekend" }).getAttribute("href")).toBe("/tag/weekend");
  });

  it("hands the words a visitor searches for to the page that owns the address", async () => {
    const page = await content.operations.page({ type: "search", query: "" });
    const onSearch = vi.fn();
    render(<SitePage page={page} onSearch={onSearch} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search for" }), {
      target: { value: "  oysters " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenCalledWith("oysters");
  });
});

describe("the post editor", () => {
  it("hands back what the editor typed and picked, and asks twice before deleting", async () => {
    const data = await content.operations.editor({ account: editor, kind: "post" });
    if (!data) throw new Error("no editor data");
    const onSave = vi.fn();
    const onRemove = vi.fn();
    render(
      <admin.EntryEditor.Component
        data={{ ...data, draft: { ...data.draft, id: "an-id" } }}
        message=""
        busy={false}
        onSave={onSave}
        onRemove={onRemove}
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "Tide tables for June" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: /^Text\./ }), {
      target: { value: "High water at six." },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Subtitle" }), {
      target: { value: "When to launch" },
    });
    fireEvent.click(screen.getByRole("switch", { name: "Show in top stories" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Outdoors" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Weekend" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Weekend" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const outdoors = data.categories.find((choice) => choice.name === "Outdoors");
    expect(onSave).toHaveBeenCalledWith({
      ...data.draft,
      id: "an-id",
      title: "Tide tables for June",
      featured: true,
      body: "High water at six.",
      fields: { subtitle: "When to launch" },
      termIds: [outdoors?.id],
    });
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onRemove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete this post" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

describe("the layouts screen", () => {
  it("moves a section, removes one, and hands back the new order for that kind of page", async () => {
    const data = await content.operations.layouts({ account: editor });
    const onSave = vi.fn();
    render(<admin.LayoutManager.Component data={data} message="" busy={false} onSave={onSave} />);
    const first = data.layouts[0];
    expect(first?.pageType).toBe("category");
    fireEvent.click(screen.getByRole("button", { name: "Move section 2 up" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove section 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Save this layout" }));
    expect(onSave).toHaveBeenCalledWith("category", [first?.sections[1]]);
  });
});

describe("the sign-in form", () => {
  it("offers to make the first account only while nobody owns the site", () => {
    const onSubmit = vi.fn();
    const { unmount } = render(
      <admin.SignInForm.Component
        hasOwner={false}
        message=""
        busy={false}
        onSubmit={onSubmit}
        embedded
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Email" }), {
      target: { value: " owner@example.com " },
    });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "a long password" } });
    fireEvent.click(screen.getByRole("button", { name: "Create the first account" }));
    expect(onSubmit).toHaveBeenCalledWith({
      email: "owner@example.com",
      password: "a long password",
      create: true,
    });
    expect((screen.getByLabelText("Password") as HTMLInputElement).type).toBe("password");
    unmount();
    render(
      <admin.SignInForm.Component hasOwner message="" busy={false} onSubmit={onSubmit} embedded />,
    );
    expect(screen.queryByRole("button", { name: /first account/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });
});
