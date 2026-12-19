// Style Dictionary preprocessor: runs on the merged dictionary before any transform and fails
// the build when a token breaks a tier, type or name rule.
import { formatViolations, type Violation } from "./rules.ts";

const REFERENCE = /\{[^{}]+\}/;
const SEGMENT = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TIER = /tokens[\\/](scale|primitive|semantic|component)[\\/]/;
const OKLCH = /^oklch\(/;

export type Tier = "scale" | "primitive" | "semantic" | "component";

/** The tier a token file belongs to, from its folder. */
export function tierOf(file: unknown): Tier | undefined {
  const match = TIER.exec(typeof file === "string" ? file : "");
  return match ? (match[1] as Tier) : undefined;
}

interface Found {
  path: string[];
  type: unknown;
  value: unknown;
  file: string;
}

/** A token or a group of tokens, as Style Dictionary hands it to a preprocessor. */
interface Group {
  $type?: unknown;
  $value?: unknown;
  filePath?: unknown;
  [key: string]: unknown;
}

function walk(node: unknown, path: string[], inherited: unknown, out: Found[]) {
  if (node === null || typeof node !== "object") return;
  const group = node as Group;
  const type = group.$type ?? inherited;
  if (Object.hasOwn(group, "$value")) {
    const file = typeof group.filePath === "string" ? group.filePath : "unknown";
    out.push({ path, type, value: group.$value, file: file.replace(/\\/g, "/") });
    return;
  }
  for (const [key, child] of Object.entries(group)) {
    if (key.startsWith("$") || key === "filePath" || key === "isSource") continue;
    walk(child, [...path, key], type, out);
  }
}

/** Every rule violation in a merged dictionary, in the order the tokens appear. */
export function findViolations(dictionary: unknown): Violation[] {
  const tokens: Found[] = [];
  walk(dictionary, [], undefined, tokens);
  const violations: Violation[] = [];
  for (const token of tokens) {
    const where = { path: token.path.join("."), file: token.file };
    const tier = tierOf(token.file);
    const hasReference = REFERENCE.test(JSON.stringify(token.value));
    if (tier === "primitive" && hasReference) violations.push({ rule: "RF001", ...where });
    if (tier === "semantic" && !hasReference) violations.push({ rule: "RF002", ...where });
    if (tier === "component" && !hasReference) violations.push({ rule: "RF006", ...where });
    if (!token.type) violations.push({ rule: "RF003", ...where });
    // A scale token is written by the chroma scale, so the same rule guards the generator.
    const raw = (tier === "primitive" || tier === "scale") && !hasReference;
    if (raw && token.type === "color" && !OKLCH.test(String(token.value)))
      violations.push({ rule: "RF005", ...where });
    if (!token.path.every((segment) => SEGMENT.test(segment)))
      violations.push({ rule: "RF004", ...where });
  }
  return violations;
}

/** Registered in the Style Dictionary config as the `renderforge/validate` preprocessor. */
export function validateTokens<T>(dictionary: T): T {
  const violations = findViolations(dictionary);
  if (violations.length > 0) throw new Error(formatViolations(violations));
  return dictionary;
}
