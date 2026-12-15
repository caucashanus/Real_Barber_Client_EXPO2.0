/** Doručení / výdej jako u merchu — včetně fyzického voucheru. */
export function cartNeedsShippingFulfillment(cart) {
    if (!cart?.lines.length)
        return false;
    return cart.lines.some((line) => line.lineType === "merchandise" || line.lineType === "voucher_physical");
}
export function checkoutPreviewNeedsShippingFulfillment(preview) {
    if (!preview)
        return false;
    if (preview.hasMerchandise)
        return true;
    if (preview.hasPhysicalVoucher)
        return true;
    return (preview.lines?.some((line) => line.lineType === "voucher_physical") ?? false);
}
