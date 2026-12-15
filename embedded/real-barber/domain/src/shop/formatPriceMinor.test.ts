import { describe, expect, it } from "vitest";
import { formatPriceMinor } from "./formatPriceMinor.js";

describe("formatPriceMinor", () => {
  it("formats whole CZK amounts without decimals", () => {
    expect(formatPriceMinor(50_000, "CZK", "cs-CZ")).toMatch(/500/);
  });

  it("formats zero", () => {
    expect(formatPriceMinor(0, "CZK", "cs-CZ")).toBeDefined();
  });
});