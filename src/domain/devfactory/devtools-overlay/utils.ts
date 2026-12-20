import { type } from "arktype";
import { defineUtil } from "@/core/contracts";
import {
  ACCESS,
  type KeyPress,
  type RoleRow,
  type StageName,
  StoredRole,
  type TabId,
  ViewerRole,
} from "./schema";

/** The tabs a role may see, in strip order. */
export const tabsFor = defineUtil<[ViewerRole], TabId[]>({
  name: "tabsFor",
  fn: (role: ViewerRole): TabId[] => [...ACCESS[role]],
  examples: [
    { args: ["admin"], returns: ["tokens", "kinds", "sections", "rules", "stage", "dependencies"] },
    { args: ["editor"], returns: ["tokens", "kinds", "sections"] },
    { args: ["anonymous"], returns: [] },
  ],
});

/** Whether the overlay may appear at all: never in production, and only for a role with tabs. */
export const mayOpen = defineUtil<[StageName, ViewerRole], boolean>({
  name: "mayOpen",
  fn: (stage: StageName, role: ViewerRole): boolean =>
    stage !== "production" && ACCESS[role].length > 0,
  examples: [
    { args: ["development", "admin"], returns: true },
    { args: ["staging", "editor"], returns: true },
    { args: ["production", "admin"], returns: false },
    { args: ["development", "anonymous"], returns: false },
  ],
});

/**
 * Whether a key press is the overlay's shortcut: Q with Shift and Ctrl (or Cmd on macOS), no
 * Alt, not held down. Read by physical key so it works on any keyboard layout.
 */
export const isToggleKey = defineUtil({
  name: "isToggleKey",
  fn: (press: KeyPress): boolean =>
    press.code === "KeyQ" &&
    press.shiftKey &&
    (press.ctrlKey || press.metaKey) &&
    !press.altKey &&
    press.repeat !== true,
  examples: [
    {
      args: [{ code: "KeyQ", ctrlKey: true, metaKey: false, shiftKey: true, altKey: false }],
      returns: true,
    },
    {
      args: [{ code: "KeyQ", ctrlKey: false, metaKey: true, shiftKey: true, altKey: false }],
      returns: true,
    },
    {
      args: [{ code: "KeyQ", ctrlKey: true, metaKey: false, shiftKey: false, altKey: false }],
      returns: false,
    },
    {
      args: [
        {
          code: "KeyQ",
          ctrlKey: true,
          metaKey: false,
          shiftKey: true,
          altKey: false,
          repeat: true,
        },
      ],
      returns: false,
    },
  ],
});

/** The tab a key moves to in a tab strip (WAI-ARIA tabs: arrows wrap, Home and End jump). */
export const stepTab = defineUtil<[readonly TabId[], TabId, string], TabId | undefined>({
  name: "stepTab",
  fn: (tabs: readonly TabId[], current: TabId, key: string): TabId | undefined => {
    const at = tabs.indexOf(current);
    if (at < 0 || tabs.length === 0) return undefined;
    const last = tabs.length - 1;
    const to =
      key === "ArrowRight"
        ? (at + 1) % tabs.length
        : key === "ArrowLeft"
          ? (at - 1 + tabs.length) % tabs.length
          : key === "Home"
            ? 0
            : key === "End"
              ? last
              : undefined;
    return to === undefined ? undefined : tabs[to];
  },
  examples: [
    { args: [["tokens", "kinds", "sections"], "kinds", "ArrowRight"], returns: "sections" },
    { args: [["tokens", "kinds", "sections"], "sections", "ArrowRight"], returns: "tokens" },
    { args: [["tokens", "kinds", "sections"], "tokens", "ArrowLeft"], returns: "sections" },
    { args: [["tokens", "kinds", "sections"], "kinds", "End"], returns: "sections" },
    { args: [["tokens", "kinds", "sections"], "kinds", "Home"], returns: "tokens" },
    { args: [["tokens", "kinds", "sections"], "kinds", "Enter"], returns: undefined },
  ],
});

/**
 * The viewer's role from their `cl_user_roles` rows: admin outranks editor, no row is
 * anonymous, and a value the table's check would refuse is ignored. This is the seam the real
 * role source uses once sign-in exists.
 */
export const roleFromRows = defineUtil<[readonly RoleRow[]], ViewerRole>({
  name: "roleFromRows",
  fn: (rows: readonly RoleRow[]): ViewerRole => {
    const roles = rows.map((row) => StoredRole.allows(row.role) && row.role);
    if (roles.includes("admin")) return "admin";
    if (roles.includes("editor")) return "editor";
    return "anonymous";
  },
  examples: [
    { args: [[{ role: "editor" }, { role: "admin" }]], returns: "admin" },
    { args: [[{ role: "editor" }]], returns: "editor" },
    { args: [[{ role: "owner" }]], returns: "anonymous" },
    { args: [[]], returns: "anonymous" },
  ],
});

/**
 * The role before sign-in exists. In development everyone is an admin unless the preview key
 * names another role; in staging and production nobody is, until the real source plugs in.
 */
export const developmentRole = defineUtil<[StageName, string | null], ViewerRole>({
  name: "developmentRole",
  fn: (stage: StageName, preview: string | null): ViewerRole => {
    if (stage !== "development") return "anonymous";
    const role = ViewerRole(preview);
    return role instanceof type.errors ? "admin" : role;
  },
  examples: [
    { args: ["development", null], returns: "admin" },
    { args: ["development", "editor"], returns: "editor" },
    { args: ["development", "root"], returns: "admin" },
    { args: ["staging", null], returns: "anonymous" },
    { args: ["production", "admin"], returns: "anonymous" },
  ],
});
