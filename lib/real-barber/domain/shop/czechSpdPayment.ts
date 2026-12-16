/**
 * Krátký platební řetězec SPD (QR platba CZ).
 * @see https://qr-platba.cz/pro-vyvojare/specifikace-formatu/
 */

export type CzechSpdPaymentInput = {
  iban: string;
  amountMinor: number;
  currency?: string;
  variableSymbol: string | number;
  message?: string;
  accountName?: string;
};

function spdEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\*/g, "%2A")
    .replace(/%/g, "%25")
    .replace(/_/g, "%5F")
    .trim();
}

function formatSpdAmount(amountMinor: number): string {
  const major = amountMinor / 100;
  return major.toFixed(2);
}

export function buildCzechSpdPaymentString(input: CzechSpdPaymentInput): string {
  const iban = input.iban.replace(/\s+/g, "").toUpperCase();
  const vs = String(input.variableSymbol).replace(/\D/g, "");
  if (!iban.startsWith("CZ") || !vs) {
    throw new Error("invalid_spd_input");
  }
  const parts = [
    "SPD*1.0",
    `ACC:${iban}`,
    `AM:${formatSpdAmount(input.amountMinor)}`,
    `CC:${spdEscape(input.currency?.trim() || "CZK")}`,
  ];
  const msg = input.message?.trim();
  if (msg) parts.push(`MSG:${spdEscape(msg.slice(0, 60))}`);
  if (input.accountName?.trim()) {
    parts.push(`RN:${spdEscape(input.accountName.trim().slice(0, 35))}`);
  }
  parts.push(`X-VS:${vs}`);
  return parts.join("*");
}