import { type } from "arktype";

/** What the tab is told about the running app. The route layer reads it and passes it in. */
export const StageFacts = type({
  stage: "'development' | 'staging' | 'production'",
  /** The raw stage setting as the build read it; empty when unset. */
  setting: "string",
  developerScreens: "boolean",
  viewerRole: "string > 0",
  /** Every full path in the route tree. */
  routes: "string[]",
});
export type StageFacts = typeof StageFacts.infer;

/** One row of the routes table. */
export const RouteRow = type({
  id: "string > 0",
  cells: { path: "string > 0", audience: "string > 0" },
});
export type RouteRow = typeof RouteRow.infer;

export const ROUTE_COLUMNS = [
  { id: "path", label: "Path" },
  { id: "audience", label: "Who it is for" },
];

export const FACT_COLUMNS = [
  { id: "fact", label: "Fact" },
  { id: "value", label: "Value" },
];
