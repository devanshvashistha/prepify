import { auth, origins } from "@/server/auth";
import { canSendMail } from "@/server/services/mail";
import { confirmEmail } from "@/server/services/email-verification";
import { confirmation, endpoints } from "@/validation/auth";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const path = url.pathname.slice("/api/auth/".length);
  const schema = endpoints.get(path);
  if ((!schema && path !== "confirm-email") || url.search) return new Response(null, { status: 404 });
  if (!origins.includes(request.headers.get("origin") ?? "")) {
    return new Response(null, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > 8192) return new Response(null, { status: 413 });
  if (!canSendMail && ["sign-up/email", "send-verification-email", "request-password-reset"].includes(path)) {
    return new Response(null, { status: 503 });
  }
  const body: unknown = await request.json().catch(() => null);
  if (path === "confirm-email") {
    const input = confirmation.safeParse(body);
    const valid = input.success && await confirmEmail(input.data.token);
    return new Response(null, { status: valid ? 204 : 400, headers: { "Cache-Control": "no-store" } });
  }
  const parsed = schema?.safeParse(body);
  if (!parsed?.success) return new Response(null, { status: 400 });

  // Forward only validated fields. Never send raw session tokens or internal errors to JavaScript.
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  const response = await auth.handler(new Request(url, {
    method: "POST", headers, body: JSON.stringify(parsed.data),
  }));
  const result = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of response.headers.getSetCookie()) result.append("Set-Cookie", cookie);
  return new Response(null, { status: response.status, headers: result });
}
