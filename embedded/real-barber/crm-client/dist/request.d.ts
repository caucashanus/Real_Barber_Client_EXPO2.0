export type CreateRequestFnOptions = {
    fetch: typeof fetch;
    getAccessToken: () => string | null | Promise<string | null>;
    onUnauthorized?: () => void;
};
export declare function createRequestFn(baseUrl: string, options: CreateRequestFnOptions): <T>(method: string, path: string, body?: unknown) => Promise<T>;
export type CrmRequestFn = ReturnType<typeof createRequestFn>;
//# sourceMappingURL=request.d.ts.map