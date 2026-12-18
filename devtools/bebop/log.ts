// The per-project event log: one JSON object per line. Records each finding and, on the next
// run, what became of it.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { type } from "arktype";
import type { Resolved } from "./emit";
import { LogRecord } from "./schema";

export const keyOf = ({ finding }: Resolved) => `${finding.tool}|${finding.ruleId}|${finding.file}`;

/** Reads the log back. Lines that no longer match the schema are skipped, not trusted. */
export function readLog(path: string): LogRecord[] {
  if (!existsSync(path)) return [];
  const records: LogRecord[] = [];
  for (const line of readFileSync(path, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      const record = LogRecord(JSON.parse(line));
      if (!(record instanceof type.errors)) records.push(record);
    } catch {
      // A torn line from an interrupted run.
    }
  }
  return records;
}

/** Appends this run: outcomes for the previous run's findings, then this run's findings. */
export function logRun(path: string, resolved: Resolved[], ok: boolean, at: string): LogRecord[] {
  const previous = readLog(path)
    .filter((record) => record.type === "run")
    .at(-1);
  const keys = [...new Set(resolved.map(keyOf))];
  const records: LogRecord[] = [];
  if (previous?.type === "run") {
    for (const key of previous.keys) {
      records.push({
        at,
        type: "outcome",
        key,
        outcome: keys.includes(key) ? "persisted" : "resolved",
      });
    }
  }
  for (const item of resolved) {
    records.push({
      at,
      type: "finding",
      key: keyOf(item),
      tool: item.finding.tool,
      ruleId: item.finding.ruleId,
      file: item.finding.file,
      line: item.finding.line,
      registered: item.rule !== undefined,
    });
  }
  records.push({ at, type: "run", ok, keys });
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, `${records.map((record) => JSON.stringify(record)).join("\n")}\n`);
  return records;
}
