import { CrmApiError, crmErrorMessage } from "./errors.js";

export type CreateRequestFnOptions = {
  fetch: typeof fetch;
  getAccessToken: () => string | null | Promise<string | null>;
  onUnauthorized?: () => void;
};

export function createRequestFn(
  baseUrl: string,
  options: CreateRequestFnOptions,
) {
  const root = baseUrl.replace(/\/$/, "");

  return async function request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const token = await options.getAccessToken();
    if (!token?.trim()) {
      throw new CrmApiError("Missing access token", 401, null);
    }

    const normalizedPath = path.replace(/^\//, "");
    const url = `${root}/${normalizedPath}`;

    const headers: Record<string, string> = {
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

    let data: unknown = null;
    const text = await res.text();
    if (text) {
      try {
        data = JSON.parse(text) as unknown;
      } catch {
        data = { message: text };
      }
    }

    if (!res.ok) {
      if (res.status === 401) {
        options.onUnauthorized?.();
      }
      throw new CrmApiError(crmErrorMessage(data), res.status, data);
    }

    return data as T;
  };
}

export type CrmRequestFn = ReturnType<typeof createRequestFn>;