import { describe, expect, it } from "vitest";
import { buildCzechSpdPaymentString } from "./czechSpdPayment.js";

describe("buildCzechSpdPaymentString", () => {
  it("builds SPD with VS and amount", () => {
    const spd = buildCzechSpdPaymentString({
      iban: "CZ65 0800 0000 1920 0014 5399",
      amountMinor: 192500,
      variableSymbol: 100042,
      message: "Real Barber e-shop",
    });
    expect(spd).toContain("ACC:CZ6508000000192000145399");
    expect(spd).toContain("AM:1925.00");
    expect(spd).toContain("CC:CZK");
    expect(spd).toContain("X-VS:100042");
    expect(spd).toContain("MSG:Real Barber e-shop");
  });
});