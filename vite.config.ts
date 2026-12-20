// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";
import { bebop, bebopFindings } from "./devtools/bebop/vite";

// The stage comes from the process environment first, then from a Vite .env file for the mode
// being built, the same places Vite itself looks. Unset, it is written as empty.
const modeFlag = process.argv.indexOf("--mode");
const mode =
  (modeFlag >= 0 ? process.argv[modeFlag + 1] : undefined) ??
  (process.argv.includes("build") ? "production" : "development");
const { VITE_APP_STAGE: fromFile = "" } = loadEnv(mode, process.cwd(), "VITE_");
const { VITE_APP_STAGE: stageSetting = fromFile } = process.env;

export default defineConfig({
  vite: {
    // BeBop runs the rule tools at the start of every build and fails it with one XML message.
    // On the dev server only, it also serves its last findings to the devtools overlay.
    plugins: [bebop(), bebopFindings()],
    // The stage setting is always written into the code, empty when unset, so the bundler can
    // tell at build time whether the developer screens are on (src/lib/stage.ts).
    define: {
      "import.meta.env.VITE_APP_STAGE": JSON.stringify(stageSetting),
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
