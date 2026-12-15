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
export declare function buildCzechSpdPaymentString(input: CzechSpdPaymentInput): string;
//# sourceMappingURL=czechSpdPayment.d.ts.map