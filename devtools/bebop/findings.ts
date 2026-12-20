// The last BeBop run's findings, read from the event log, for the devtools overlay's Rules tab.
// Served by the dev server only (see vite.ts), so a build never carries it.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { readLog } from "./log";
import { Config, parse } from "./schema";

/** The path the dev server answers on. */
export const FINDINGS_PATH = "/__coldlight/bebop-findings";

export interface LastRun {
  /** When the last run happened; null when BeBop has never run here. */
  readonly at: string | null;
  readonly ok: boolean | null;
  readonly findings: readonly {
    tool: string;
    ruleId: string;
    file: string;
    line: number;
    registered: boolean;
  }[];
}

/** Reads the log named in bebop.config.json and returns the last run's findings. */
export function lastRun(cwd: string, configPath = "bebop.config.json"): LastRun {
  const path = resolve(cwd, configPath);
  if (!existsSync(path)) return { at: null, ok: null, findings: [] };
  const config = parse(Config, JSON.parse(readFileSync(path, "utf8")), configPath);
  const records = readLog(resolve(cwd, config.log));
  const run = records.filter((record) => record.type === "run").at(-1);
  if (run?.type !== "run") return { at: null, ok: null, findings: [] };
  const findings = records.flatMap((record) =>
    record.type === "finding" && record.at === run.at
      ? [
          {
            tool: record.tool,
            ruleId: record.ruleId,
            file: record.file,
            line: record.line,
            registered: record.registered,
          },
        ]
      : [],
  );
  return { at: run.at, ok: run.ok, findings };
}
