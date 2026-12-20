// The Icon and Image kinds, whole chain: a name goes in; what is drawn, what a screen reader
// is told, and what the generated stylesheet selects on come out.
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Icon, Image } from "@/lib/coldlight/components";
import { ICON_NAMES, ICONS } from "@/lib/coldlight/generated/icons";
import { IMAGES } from "@/lib/coldlight/generated/images";
import { RECIPES } from "@/lib/coldlight/generated/recipes";

const kind = (element: Element | null) => element?.getAttribute("data-cl-component");

describe("coldlight: Icon", () => {
  it("is decoration by default: hidden from screen readers, with no name", () => {
    const { container } = render(<Icon name="search" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("is an image with a name when it is given a label", () => {
    render(<Icon name="trash" label="Delete" />);
    const icon = screen.getByRole("img", { name: "Delete" });
    expect(icon).not.toHaveAttribute("aria-hidden");
    expect(kind(icon)).toBe("icon");
  });

  it("draws the shapes the media build wrote, on its square, and sets no colour or size itself", () => {
    const { container } = render(<Icon name="calendar" />);
    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg.children).toHaveLength(ICONS.calendar.length);
    for (const attribute of ["width", "height", "fill", "stroke", "color", "style"])
      expect(svg.hasAttribute(attribute), attribute).toBe(false);
    for (const shape of Array.from(svg.children)) {
      expect(shape.hasAttribute("style")).toBe(false);
      for (const paint of ["fill", "stroke"]) {
        const value = shape.getAttribute(paint);
        if (value !== null) expect(["none", "currentColor"]).toContain(value);
      }
    }
  });

  it("takes its size and tone from the recipe's variants", () => {
    const { container } = render(<Icon name="star" size="large" tone="accent" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("data-size", "large");
    expect(svg).toHaveAttribute("data-tone", "accent");
    expect(RECIPES.icon.axes.size).toEqual(["large", "medium", "small"]);
  });

  it("has at least twenty icons, every one named in words", () => {
    expect(ICON_NAMES.length).toBeGreaterThanOrEqual(20);
    for (const name of ICON_NAMES) expect(name).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it("refuses a name the media build did not write", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Icon name={"rocket" as "star"} />)).toThrow(/Icon.*props rejected/s);
    quiet.mockRestore();
  });
});

describe("coldlight: Image", () => {
  it("offers AVIF, then WebP, then a fallback image, from the manifest by name", () => {
    const { container } = render(<Image name="dawn" alt="Dawn" width={960} height={600} />);
    const picture = container.querySelector("picture") as HTMLElement;
    const types = Array.from(picture.querySelectorAll("source")).map((s) => s.type);
    expect(types).toEqual(["image/avif", "image/webp"]);
    expect(picture.lastElementChild?.tagName).toBe("IMG");
    const img = screen.getByRole("img", { name: "Dawn" });
    expect(img).toHaveAttribute("src", IMAGES.dawn.fallback.src);
    expect(img).toHaveAttribute("srcset", IMAGES.dawn.fallback.srcSet);
    expect(picture.querySelector("source")).toHaveAttribute(
      "srcset",
      IMAGES.dawn.sources[0].srcSet,
    );
    expect(kind(img)).toBe("image");
  });

  it("keeps its space: width and height always set, and loads lazily unless told otherwise", () => {
    const { rerender } = render(<Image name="tiles" alt="Tiles" width={480} height={480} />);
    let img = screen.getByRole("img", { name: "Tiles" });
    expect(img).toHaveAttribute("width", "480");
    expect(img).toHaveAttribute("height", "480");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
    rerender(<Image name="tiles" alt="Tiles" width={480} height={480} eager />);
    img = screen.getByRole("img", { name: "Tiles" });
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
  });

  it("passes sizes to every source and takes sources it is handed instead of a name", () => {
    const { container } = render(
      <Image
        src="/up/a.jpg"
        srcSet="/up/a.jpg 800w"
        sources={[{ type: "image/avif", srcSet: "/up/a.avif 800w" }]}
        sizes="50vw"
        alt="Uploaded"
        width={800}
        height={600}
      />,
    );
    expect(container.querySelector("source")).toHaveAttribute("sizes", "50vw");
    expect(screen.getByRole("img", { name: "Uploaded" })).toHaveAttribute("sizes", "50vw");
    expect(screen.getByRole("img")).toHaveAttribute("src", "/up/a.jpg");
  });

  it("allows an empty alt for decoration, which hides it from screen readers", () => {
    const { container } = render(<Image name="tiles" alt="" width={10} height={10} />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("takes its ratio and corner from the recipe's variants", () => {
    render(<Image name="ripple" alt="R" width={9} height={6} ratio="wide" corner="round" />);
    const img = screen.getByRole("img", { name: "R" });
    expect(img).toHaveAttribute("data-ratio", "wide");
    expect(img).toHaveAttribute("data-corner", "round");
    expect(img).not.toHaveAttribute("style");
  });

  it("refuses a missing alt, a missing size, or neither a name nor a src", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const bad = [
      { name: "dawn", width: 1, height: 1 },
      { name: "dawn", alt: "x", height: 1 },
      { alt: "x", width: 1, height: 1 },
      { name: "nowhere", alt: "x", width: 1, height: 1 },
    ];
    for (const props of bad)
      expect(
        () => render(<Image {...(props as unknown as Parameters<typeof Image>[0])} />),
        JSON.stringify(props),
      ).toThrow(/props rejected/);
    quiet.mockRestore();
  });
});
