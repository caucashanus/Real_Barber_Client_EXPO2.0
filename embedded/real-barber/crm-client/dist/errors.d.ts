export type CrmApiErrorBody = unknown;
export declare class CrmApiError extends Error {
    readonly status: number;
    readonly body: CrmApiErrorBody;
    constructor(message: string, status: number, body: CrmApiErrorBody);
}
export declare function crmErrorMessage(body: unknown): string;
//# sourceMappingURL=errors.d.ts.map