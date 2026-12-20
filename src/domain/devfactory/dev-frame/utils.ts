import { defineUtil } from "@/core/contracts";
import { type DevScreen, ScreenLink } from "./schema";

/** What the registry holds for one feature, as far as the navigation needs it. */
interface Registered {
  readonly feature: { readonly domain: string; readonly summary: string };
  readonly screen?: unknown;
}

/** The developer screens in a feature registry, ordered by path: every devfactory feature that exports a `screen`. */
export const screensOf = defineUtil({
  name: "screensOf",
  fn: (registry: Readonly<Record<string, Registered>>): DevScreen[] =>
    Object.values(registry)
      .flatMap((module) => {
        if (module.feature.domain !== "devfactory" || module.screen === undefined) return [];
        const link = ScreenLink.assert(module.screen);
        return [{ path: link.path, title: link.title, summary: module.feature.summary }];
      })
      .sort((a, b) => a.path.localeCompare(b.path)),
  examples: [
    {
      args: [
        {
          "devfactory/b": {
            feature: { domain: "devfactory", summary: "Second screen." },
            screen: { path: "/dev/b", title: "B" },
          },
          "devfactory/a": {
            feature: { domain: "devfactory", summary: "First screen." },
            screen: { path: "/dev/a", title: "A" },
          },
          "devfactory/helper": { feature: { domain: "devfactory", summary: "No screen." } },
          "catalog/item": {
            feature: { domain: "catalog", summary: "Another domain." },
            screen: { path: "/dev/item", title: "Item" },
          },
        },
      ],
      returns: [
        { path: "/dev/a", title: "A", summary: "First screen." },
        { path: "/dev/b", title: "B", summary: "Second screen." },
      ],
    },
  ],
});
