export class CrmApiError extends Error {
    status;
    body;
    constructor(message, status, body) {
        super(message);
        this.name = "CrmApiError";
        this.status = status;
        this.body = body;
    }
}
export function crmErrorMessage(body) {
    if (!body || typeof body !== "object")
        return "CRM request failed";
    const row = body;
    if (typeof row.message === "string" && row.message.trim()) {
        return row.message.trim();
    }
    if (typeof row.error === "string" && row.error.trim()) {
        return row.error.trim();
    }
    return "CRM request failed";
}
