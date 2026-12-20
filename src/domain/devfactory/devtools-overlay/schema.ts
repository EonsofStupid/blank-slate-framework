import { type } from "arktype";

/**
 * Who is looking. `admin` and `editor` are the roles `cl_user_roles` holds
 * (deploy/postgres/migrations/0002_cms.sql); `anonymous` is everyone with neither.
 */
export const ViewerRole = type("'admin' | 'editor' | 'anonymous'");
export type ViewerRole = typeof ViewerRole.infer;

/** The roles a stored row can carry, exactly as the `cl_user_roles.role` check allows. */
export const StoredRole = type("'admin' | 'editor'");
export type StoredRole = typeof StoredRole.infer;

/** One row of `cl_user_roles`, as far as the role needs it. */
export const RoleRow = type({ role: "string" });
export type RoleRow = typeof RoleRow.infer;

/** The overlay's tabs, in the order the strip shows them. */
export const TAB_IDS = ["tokens", "kinds", "sections", "rules", "stage", "dependencies"] as const;
export const TabId = type("'tokens' | 'kinds' | 'sections' | 'rules' | 'stage' | 'dependencies'");
export type TabId = typeof TabId.infer;

/** What each tab is called in the strip. */
export const TAB_TITLES: Readonly<Record<TabId, string>> = {
  tokens: "Tokens",
  kinds: "Kinds",
  sections: "Section styles",
  rules: "Rules",
  stage: "Stage and routes",
  dependencies: "Dependencies",
};

/**
 * The permission model: which tabs each role sees. A role with no tabs never sees the overlay.
 * Proposed in .ai/plans/agents-devtools.md; admin sees everything, editor sees what shapes the
 * look (tokens, kinds, section styles), anonymous sees nothing.
 */
export const ACCESS: Readonly<Record<ViewerRole, readonly TabId[]>> = {
  admin: TAB_IDS,
  editor: ["tokens", "kinds", "sections"],
  anonymous: [],
};

/**
 * Where the viewer's role comes from. The development source is used until sign-in exists; the
 * real one reads the signed-in user's rows from `cl_user_roles` and hands them to `roleFromRows`.
 * It may answer at once or later.
 */
export type RoleSource = () => ViewerRole | Promise<ViewerRole>;

/** In development, this browser-storage key picks the role to preview (admin, editor, anonymous). */
export const ROLE_PREVIEW_KEY = "coldlight:devtools-role";

/** The keys that open and close the overlay, as people read them. */
export const SHORTCUT_LABEL = "Ctrl+Shift+Q (Cmd+Shift+Q on macOS)";

/** What a key press carries, as far as the shortcut needs it. */
export const KeyPress = type({
  code: "string",
  ctrlKey: "boolean",
  metaKey: "boolean",
  shiftKey: "boolean",
  altKey: "boolean",
  "repeat?": "boolean",
});
export type KeyPress = typeof KeyPress.infer;

/** The stages, as src/lib/stage.ts names them. */
export const StageName = type("'development' | 'staging' | 'production'");
export type StageName = typeof StageName.infer;
