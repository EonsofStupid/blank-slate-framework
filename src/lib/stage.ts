// The one stage setting. Everything that differs between development, staging and production
// reads it from here; nothing else reads import.meta.env.DEV.
// Decision: .ai/decisions/0023-stages.md.
import { type } from "arktype";

export const Stage = type("'development' | 'staging' | 'production'");
export type Stage = typeof Stage.infer;

/** The setting's name. It is read when the app is built, so the browser and the server agree. */
export const STAGE_SETTING = "VITE_APP_STAGE";

/**
 * The stage for a setting. Left unset, the dev server is development and a build is
 * production. A value that is not a stage is refused, never guessed at.
 */
export function resolveStage(setting: string | undefined, devServer: boolean): Stage {
  if (setting === undefined || setting === "") return devServer ? "development" : "production";
  const stage = Stage(setting);
  if (stage instanceof type.errors)
    throw new Error(
      `${STAGE_SETTING} is "${setting}". Valid stages: development, staging, production.`,
    );
  return stage;
}

// Both values are put into the code as plain text when the app is built (vite.config.ts makes
// sure the setting is always there, even when empty).
const setting = import.meta.env.VITE_APP_STAGE;
const devServer = import.meta.env.DEV;

/** The setting as the build read it, empty when unset (shown by the devtools overlay). */
export const stageSetting: string = setting ?? "";

/** The stage this build runs as. */
export const stage: Stage = resolveStage(setting, devServer);

/**
 * Developer screens are on in development and staging, off in production. Written as one plain
 * expression so the bundler can work it out while building and leave the screens' code out of
 * a production build; the stage test proves it agrees with `stage` for every setting.
 */
export const developerScreens: boolean = setting ? setting !== "production" : devServer;
