function asRecord(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    return value;
}
/** CRM číslo objednávky — number nebo numeric string. */
export function parseCrmOrderNumber(raw) {
    if (typeof raw === "number" && Number.isFinite(raw))
        return raw;
    if (typeof raw === "string") {
        const trimmed = raw.trim();
        if (!trimmed)
            return null;
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
}
export function parseCrmOrderNumberFromRow(row) {
    const record = asRecord(row);
    if (!record)
        return null;
    return (parseCrmOrderNumber(record.orderNumber) ??
        parseCrmOrderNumber(record.order_number) ??
        parseCrmOrderNumber(record.displayOrderNumber) ??
        null);
}
