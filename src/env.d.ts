// Build-time settings this app reads. Vite puts each value into the code when it builds.
interface ImportMetaEnv {
  /** The stage this build is for: development, staging or production. See src/lib/stage.ts. */
  readonly VITE_APP_STAGE?: string;
}
