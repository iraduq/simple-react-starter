import { API_URL } from "../../lib/config";

export type Call = {
  url: string;
  path: string;
  method: string;
  body: unknown;
  headers: Record<string, string>;
};

const realFetch = globalThis.fetch;

export const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Înlocuiește fetch și întoarce lista cererilor trimise. */
export function mockFetch(handler: (call: Call) => Response | Promise<Response> = () => jsonResponse(200, {})) {
  const calls: Call[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    let body: unknown = init?.body ?? null;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        // rămâne text
      }
    }
    const call: Call = {
      url,
      path: url.startsWith(API_URL) ? url.slice(API_URL.length) : url,
      method: init?.method ?? "GET",
      body,
      headers: (init?.headers ?? {}) as Record<string, string>,
    };
    calls.push(call);
    return handler(call);
  }) as typeof fetch;
  return calls;
}

export const restoreFetch = () => {
  globalThis.fetch = realFetch;
};
