// What every kind of unit shares: the kinds, the brand that proves a unit came from its
// define function, and the error a broken declaration throws.
import { type Type, type } from "arktype";

export const KINDS = ["feature", "service", "util", "plugin", "hook", "ui"] as const;
export type Kind = (typeof KINDS)[number];

/** The part every unit has. Each kind adds its own fields. */
export interface Unit<K extends Kind = Kind> {
  readonly kind: K;
  readonly name: string;
}

/** Thrown when a declaration, or data crossing a unit's boundary, breaks the kind's contract. */
export class ContractError extends Error {
  constructor(kind: Kind, name: string, problem: string) {
    super(`${kind} "${name}": ${problem}`);
    this.name = "ContractError";
  }
}

/** Folder-style names: lowercase words joined by hyphens. */
export const KebabName = type(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/);

const defined = new WeakSet<object>();

/** Marks a unit as built by its define function and makes it read-only. */
export function seal<T extends Unit>(unit: T): Readonly<T> {
  defined.add(unit);
  return Object.freeze(unit);
}

/** True only for a value a define function returned. A look-alike object is not a unit. */
export function isUnit(value: unknown): value is Unit {
  return typeof value === "object" && value !== null && defined.has(value);
}

const nameOf = (declaration: unknown) => {
  const name = (declaration as { name?: unknown } | null)?.name;
  return typeof name === "string" ? name : "(unnamed)";
};

/** Checks a declaration against its kind's schema, or throws naming the unit and every problem. */
export function declare<T>(kind: Kind, schema: Type<T>, declaration: unknown): T {
  const result = schema(declaration);
  if (result instanceof type.errors)
    throw new ContractError(kind, nameOf(declaration), result.summary.replace(/\n/g, "; "));
  return result as T;
}
