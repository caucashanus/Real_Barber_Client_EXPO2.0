import { CrmApiError, crmErrorMessage } from "./errors.js";
export function createRequestFn(baseUrl, options) {
    const root = baseUrl.replace(/\/$/, "");
    return async function request(method, path, body) {
        const token = await options.getAccessToken();
        if (!token?.trim()) {
            throw new CrmApiError("Missing access token", 401, null);
        }
        const normalizedPath = path.replace(/^\//, "");
        const url = `${root}/${normalizedPath}`;
        const headers = {
            Accept: "application/json",
            Authorization: `Bearer ${token.trim()}`,
        };
        if (body !== undefined) {
            headers["Content-Type"] = "application/json";
        }
        const res = await options.fetch(url, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            cache: "no-store",
        });
        let data = null;
        const text = await res.text();
        if (text) {
            try {
                data = JSON.parse(text);
            }
            catch {
                data = { message: text };
            }
        }
        if (!res.ok) {
            if (res.status === 401) {
                options.onUnauthorized?.();
            }
            throw new CrmApiError(crmErrorMessage(data), res.status, data);
        }
        return data;
    };
}
