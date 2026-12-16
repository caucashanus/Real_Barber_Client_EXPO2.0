export type CrmApiErrorBody = unknown;

export class CrmApiError extends Error {
  readonly status: number;
  readonly body: CrmApiErrorBody;

  constructor(message: string, status: number, body: CrmApiErrorBody) {
    super(message);
    this.name = "CrmApiError";
    this.status = status;
    this.body = body;
  }
}

export function crmErrorMessage(body: unknown): string {
  if (!body || typeof body !== "object") return "CRM request failed";
  const row = body as Record<string, unknown>;
  if (typeof row.message === "string" && row.message.trim()) {
    return row.message.trim();
  }
  if (typeof row.error === "string" && row.error.trim()) {
    return row.error.trim();
  }
  return "CRM request failed";
}