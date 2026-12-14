import { maxImport } from "@/validation/coding";
import type { SyncState } from "@/generated/prisma/enums";

export async function readJson(stream: ReadableStream<Uint8Array>, limit = maxImport) {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      throw new RangeError("Import too large");
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode()) as unknown;
}

type Result = { error: SyncState } | { data: unknown };
export async function requestFeed(endpoint: string | undefined, token: string | undefined,
  handle: string, transport = fetch): Promise<Result> {
  if (!endpoint) return { error: "UNSUPPORTED" };
  const url = new URL(endpoint);
  url.searchParams.set("handle", handle);
  const signal = AbortSignal.timeout(8000);
  try {
    const res = await transport(url, {
      cache: "no-store", redirect: "error", signal,
      headers: { Accept: "application/json", ...(token && { Authorization: "Bearer " + token }) },
    });
    if (!res.ok || !res.body || !/^application\/json(?:;|$)/i.test(res.headers.get("content-type") ?? "")) {
      await res.body?.cancel();
      if (res.status === 429) return { error: "RATE_LIMITED" };
      if (res.status === 404) return { error: "UNAVAILABLE" };
      if ([401, 403].includes(res.status)) return { error: "DENIED" };
      return { error: res.ok ? "INVALID_DATA" : "FAILED" };
    }
    try {
      return { data: await readJson(res.body) };
    } catch {
      return { error: signal.aborted ? "TIMEOUT" : "INVALID_DATA" };
    }
  } catch (error) {
    return { error: signal.aborted || (error instanceof Error && error.name === "TimeoutError") ? "TIMEOUT" : "FAILED" };
  }
}
