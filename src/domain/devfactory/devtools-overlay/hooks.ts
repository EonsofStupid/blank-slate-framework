import { useEffect, useState } from "react";
import { defineHook } from "@/core/contracts";
import { ROLE_PREVIEW_KEY, type RoleSource, type StageName, type ViewerRole } from "./schema";
import { developmentRole, isToggleKey } from "./utils";

/** The role source used until sign-in exists: reads the preview key in development. */
function developmentSource(stage: StageName): RoleSource {
  return () => {
    let preview: string | null = null;
    try {
      preview = window.localStorage.getItem(ROLE_PREVIEW_KEY);
    } catch {
      // Storage can be refused (private windows, sandboxed frames); the default stands.
    }
    return developmentRole.fn(stage, preview);
  };
}

/**
 * The viewer's role, read after the page has loaded, so the server's render and the browser's
 * first render agree. Anonymous until the source answers. Left out, the source is the
 * development one (see `developmentRole`).
 *
 * SEAM: once sign-in exists, pass a source that reads the signed-in user's `cl_user_roles`
 * rows through the db adapter and returns `roleFromRows.fn(rows)`. Nothing else changes.
 */
export const useViewerRole = defineHook({
  name: "useViewerRole",
  use: (stage: StageName, source?: RoleSource): ViewerRole => {
    const [role, setRole] = useState<ViewerRole>("anonymous");
    useEffect(() => {
      let live = true;
      const read = source ?? developmentSource(stage);
      Promise.resolve(read()).then(
        (answer) => live && setRole(answer),
        () => live && setRole("anonymous"),
      );
      return () => {
        live = false;
      };
    }, [stage, source]);
    return role;
  },
});

/** Calls `onToggle` when the overlay's shortcut is pressed anywhere on the page. */
export const useToggleKey = defineHook({
  name: "useToggleKey",
  use: (onToggle: () => void, enabled: boolean): void => {
    useEffect(() => {
      if (!enabled) return;
      const listen = (event: KeyboardEvent) => {
        if (!isToggleKey.fn(event)) return;
        event.preventDefault();
        onToggle();
      };
      window.addEventListener("keydown", listen);
      return () => window.removeEventListener("keydown", listen);
    }, [onToggle, enabled]);
  },
});
