// Vite plugins. bebop(): runs BeBop once at the start of a build and fails the build with its message.
// Build only, so the dev server and the preview are never blocked.
import type { Plugin } from "vite";
import { FINDINGS_PATH, lastRun } from "./findings";
import { runBebop } from "./run";

export function bebop(): Plugin {
  // A build starts once per environment (client, server); BeBop runs for the first only.
  let done = false;
  return {
    name: "bebop",
    apply: "build",
    buildStart() {
      if (done) return;
      done = true;
      const result = runBebop({ cwd: process.cwd() });
      if (result.ok) return;
      // Build wrappers cut long messages short, so the first line names the first location.
      const first = result.findings[0]?.finding;
      const where = first
        ? `${first.ruleId} at ${first.file}:${first.line}`
        : `${result.failures[0]?.tool ?? "a tool"} could not be read`;
      const count = result.findings.length + result.failures.length;
      this.error(`BeBop stopped the build: ${where} (${count} in total).\n${result.xml}`);
    },
  };
}

/**
 * Vite plugin, dev server only: answers FINDINGS_PATH with the last BeBop run's findings as
 * JSON, for the devtools overlay. A build never includes it.
 */
export function bebopFindings(): Plugin {
  return {
    name: "bebop-findings",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(FINDINGS_PATH, (_request, response) => {
        response.setHeader("content-type", "application/json");
        try {
          response.end(JSON.stringify(lastRun(process.cwd())));
        } catch (error) {
          response.statusCode = 500;
          response.end(JSON.stringify({ error: String(error) }));
        }
      });
    },
  };
}
