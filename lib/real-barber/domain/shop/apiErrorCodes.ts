export type ShopApiErrorCode =
  | "cart_line_not_found"
  | "insufficient_stock"
  | "variant_required"
  | "unknown";

type CrmLikeError = {
  name: string;
  message: string;
  status: number;
  body: unknown;
};

function isCrmApiError(err: unknown): err is CrmLikeError {
  return (
    err instanceof Error &&
    err.name === "CrmApiError" &&
    typeof (err as CrmLikeError).status === "number"
  );
}

export function classifyShopApiError(err: unknown): ShopApiErrorCode {
  if (err instanceof Error && err.message === "VARIANT_REQUIRED") {
    return "variant_required";
  }
  if (isCrmApiError(err)) {
    const data = (err.body ?? {}) as { error?: string; message?: string };
    const code = (data.error ?? "").toUpperCase();
    if (code === "INSUFFICIENT_STOCK" || (err.status === 409 && code.includes("STOCK"))) {
      return "insufficient_stock";
    }
    const msg = (data.message ?? err.message).toLowerCase();
    if (
      msg.includes("cart line not found") ||
      msg.includes("cart_line_not_found")
    ) {
      return "cart_line_not_found";
    }
  }
  return "unknown";
}