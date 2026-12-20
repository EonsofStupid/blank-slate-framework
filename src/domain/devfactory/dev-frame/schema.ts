import { type } from "arktype";

/** Where a developer screen lives and what the navigation calls it. A feature exports one as `screen`. */
export const ScreenLink = type({
  path: /^\/dev(\/[a-z]+(-[a-z]+)*)?$/,
  title: "string > 0",
});
export type ScreenLink = typeof ScreenLink.infer;

/** A screen as the navigation shows it: its link plus the feature's summary. */
export const DevScreen = type({
  path: ScreenLink.get("path"),
  title: "string > 0",
  summary: "string > 0",
});
export type DevScreen = typeof DevScreen.infer;

/** The overview screen, which lists the others. */
export const screen = ScreenLink.assert({ path: "/dev", title: "Overview" });
