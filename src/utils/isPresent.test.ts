import { describe, it, expect } from "vitest";
import isPresent from "./isPresent";

describe("isPresent", () => {
  it("should return false for undefined", () => {
    expect(isPresent(undefined)).toBe(false);
  });

  it("should return false for null", () => {
    expect(isPresent(null)).toBe(false);
  });

  it("should return false for empty string", () => {
    expect(isPresent("")).toBe(false);
  });

  it("should return false for empty array", () => {
    expect(isPresent([])).toBe(false);
  });

  it("should return false for empty object", () => {
    expect(isPresent({})).toBe(false);
  });

  it("should return true for non-empty string", () => {
    expect(isPresent("hello")).toBe(true);
  });

  it("should return true for non-empty array", () => {
    expect(isPresent([1, 2])).toBe(true);
  });

  it("should return true for non-empty object", () => {
    expect(isPresent({ a: 1 })).toBe(true);
  });
});
