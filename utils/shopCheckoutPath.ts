function normalizeShopPath(pathname: string): string {
  return pathname.split('?')[0]?.replace(/\/$/, '') || '/';
}

function pathIncludesCheckoutSegment(p: string): boolean {
  return (
    p.includes('/shop-checkout') ||
    p.includes('/screens/shop/cart') ||
    /\/screens\/shop\/\(checkout\)\/order-[23]$/.test(p) ||
    /\/screens\/shop\/order-[23]$/.test(p)
  );
}

/** Order 1–3 — skrýt floating košík (už jsme v checkoutu). */
export function isShopCheckoutFlowPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const p = normalizeShopPath(pathname);
  if (!pathIncludesCheckoutSegment(p)) return false;
  if (p.includes('/cart')) return true;
  return /\/order-2$/.test(p) || /\/order-3$/.test(p);
}