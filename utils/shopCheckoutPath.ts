function normalizeShopPath(pathname: string): string {
  return pathname.split('?')[0]?.replace(/\/$/, '') || '/';
}

/** Order 1–3 — skrýt floating / header košík (včetně expo group `(checkout)`). */
export function isShopCheckoutFlowPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const p = normalizeShopPath(pathname);
  if (!p.includes('/screens/shop')) return false;
  if (p.includes('/screens/shop/cart')) return true;
  return /\/order-2$/.test(p) || /\/order-3$/.test(p);
}