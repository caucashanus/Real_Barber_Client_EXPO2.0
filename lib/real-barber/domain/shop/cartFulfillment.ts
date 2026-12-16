import type { ShopCart, ShopCheckoutPreview } from "../../crm-client/shop/types";

/** Doručení / výdej jako u merchu — včetně fyzického voucheru. */
export function cartNeedsShippingFulfillment(
  cart: Pick<ShopCart, "lines"> | null | undefined,
): boolean {
  if (!cart?.lines.length) return false;
  return cart.lines.some(
    (line) =>
      line.lineType === "merchandise" || line.lineType === "voucher_physical",
  );
}

export function checkoutPreviewNeedsShippingFulfillment(
  preview: ShopCheckoutPreview | null | undefined,
): boolean {
  if (!preview) return false;
  if (preview.hasMerchandise) return true;
  if (preview.hasPhysicalVoucher) return true;
  return (
    preview.lines?.some((line) => line.lineType === "voucher_physical") ?? false
  );
}