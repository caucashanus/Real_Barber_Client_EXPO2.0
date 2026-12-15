import { parseShopProductCashback } from "./cashback.js";
function readString(value) {
    if (typeof value !== "string")
        return null;
    const t = value.trim();
    return t.length > 0 ? t : null;
}
export function readShopCartLineCategoryName(raw) {
    if (!raw || typeof raw !== "object")
        return null;
    return readString(raw.categoryName);
}
function parseLineType(value) {
    if (value === "merchandise" ||
        value === "voucher_digital" ||
        value === "voucher_physical") {
        return value;
    }
    return null;
}
function parseQuantity(row) {
    return typeof row.quantity === "number" && Number.isFinite(row.quantity)
        ? row.quantity
        : 1;
}
function parseLineMeta(row) {
    return {
        categoryName: readShopCartLineCategoryName(row),
        cashback: parseShopProductCashback(row.cashback) ?? undefined,
        quantity: parseQuantity(row),
    };
}
function normalizeLine(raw) {
    if (!raw || typeof raw !== "object")
        return null;
    const row = raw;
    const id = readString(row.id);
    const productId = readString(row.productId);
    const lineType = parseLineType(row.lineType);
    if (!id || !productId || !lineType)
        return null;
    const meta = parseLineMeta(row);
    return {
        ...row,
        id,
        productId,
        lineType,
        ...meta,
    };
}
function normalizeCheckoutPreviewLine(raw) {
    if (!raw || typeof raw !== "object")
        return null;
    const row = raw;
    const lineId = readString(row.lineId) ?? readString(row.id);
    const productId = readString(row.productId);
    const lineType = parseLineType(row.lineType);
    if (!lineId || !productId || !lineType)
        return null;
    const meta = parseLineMeta(row);
    return {
        ...row,
        lineId,
        productId,
        lineType,
        ...meta,
        unitPriceMinor: typeof row.unitPriceMinor === "number" ? row.unitPriceMinor : 0,
        lineAmountMinor: typeof row.lineAmountMinor === "number" ? row.lineAmountMinor : 0,
    };
}
export function normalizeShopCheckoutPreview(preview) {
    const lines = (preview.lines ?? [])
        .map((line) => normalizeCheckoutPreviewLine(line))
        .filter((l) => l !== null);
    return { ...preview, lines };
}
export function normalizeShopCart(cart) {
    const lines = (cart.lines ?? [])
        .map((line) => normalizeLine(line))
        .filter((l) => l !== null);
    return { ...cart, lines };
}
export function normalizeShopCartResponse(res) {
    if (!res.cart)
        return res;
    return { ...res, cart: normalizeShopCart(res.cart) };
}
