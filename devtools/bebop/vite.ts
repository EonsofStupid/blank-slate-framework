// Vite plugin: runs BeBop once at the start of a build and fails the build with its message.
// Build only, so the dev server and the preview are never blocked.
import type { Plugin } from "vite";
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
