// @vitest-environment node
import { createServerFn } from "@tanstack/react-start";
import { type } from "arktype";
import { describe, expect, expectTypeOf, it } from "vitest";

import { assertInput, clampInt, InputValidationError } from "@/lib/schemas/shared";

const Note = type({ title: "string > 0", "priority?": "number.integer" });

describe("assertInput", () => {
  const validate = assertInput(Note);

  it("returns the typed value for valid input", () => {
    const note = validate({ title: "Buy milk", priority: 2 });
    expect(note).toEqual({ title: "Buy milk", priority: 2 });
    expectTypeOf(note).toEqualTypeOf<{ title: string; priority?: number }>();
  });

  it("throws InputValidationError naming every problem", () => {
    expect(() => validate({ title: "", priority: 1.5 })).toThrow(InputValidationError);
    expect(() => validate({ title: "", priority: 1.5 })).toThrow(/title/);
    expect(() => validate({ title: "", priority: 1.5 })).toThrow(/priority/);
    expect(() => validate(null)).toThrow(InputValidationError);
  });

  it("is accepted by a server function's inputValidator and types the handler's data", () => {
    const save = createServerFn({ method: "POST" })
      .inputValidator(assertInput(Note))
      .handler(async ({ data }) => {
        expectTypeOf(data).toEqualTypeOf<{ title: string; priority?: number }>();
        return data.title;
      });
    expect(typeof save).toBe("function");
  });

  it("exposes the Standard Schema interface TanStack validators accept", () => {
    const standard = Note["~standard"];
    expect(standard.version).toBe(1);
    expect(standard.validate({ title: "ok" })).toEqual({ value: { title: "ok" } });
    expect(standard.validate({ title: 1 })).toHaveProperty("issues");
  });
});

describe("clampInt", () => {
  it("clamps into the range and truncates fractions", () => {
    expect(clampInt(5, 0, 10)).toBe(5);
    expect(clampInt(-3, 0, 10)).toBe(0);
    expect(clampInt(99, 0, 10)).toBe(10);
    expect(clampInt(4.9, 0, 10)).toBe(4);
    expect(clampInt(-0.5, -5, 5)).toBe(0);
  });

  it("falls back to the minimum for non-finite values", () => {
    expect(clampInt(Number.NaN, 1, 10)).toBe(1);
    expect(clampInt(Number.POSITIVE_INFINITY, 1, 10)).toBe(1);
  });
});
