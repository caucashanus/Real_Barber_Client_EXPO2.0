/** Minor units (haléře) → display price (default CZK). */
export function formatPriceMinor(amountMinor, currency = "CZK", locale = "cs-CZ") {
    const major = amountMinor / 100;
    if (currency === "CZK") {
        return new Intl.NumberFormat(locale, {
            style: "currency",
            currency: "CZK",
            minimumFractionDigits: 0,
            maximumFractionDigits: major % 1 === 0 ? 0 : 2,
        }).format(major);
    }
    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
    }).format(major);
}
