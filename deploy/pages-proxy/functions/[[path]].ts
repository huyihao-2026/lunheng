const WORKER_ORIGIN = "https://lunheng.lunheng.workers.dev";

export async function onRequest(context: { request: Request }): Promise<Response> {
  const incoming = new URL(context.request.url);
  const target = new URL(context.request.url);
  target.hostname = new URL(WORKER_ORIGIN).hostname;
  target.protocol = "https:";
  target.port = "";

  const headers = new Headers(context.request.headers);
  headers.set("x-forwarded-host", incoming.host);
  headers.set("x-forwarded-proto", incoming.protocol.replace(":", ""));
  if (headers.has("origin")) headers.set("origin", WORKER_ORIGIN);
  if (headers.has("referer")) headers.set("referer", `${WORKER_ORIGIN}${incoming.pathname}${incoming.search}`);

  const hasBody = !["GET", "HEAD"].includes(context.request.method);
  const response = await fetch(target.toString(), {
    method: context.request.method,
    headers,
    body: hasBody ? context.request.body : undefined,
    redirect: "manual",
  });

  const out = new Headers(response.headers);
  const location = out.get("location");
  if (location) {
    try {
      const loc = new URL(location, WORKER_ORIGIN);
      if (loc.hostname === new URL(WORKER_ORIGIN).hostname) {
        loc.protocol = "https:";
        loc.host = incoming.host;
        out.set("location", loc.toString());
      }
    } catch {
      // leave non-URL location untouched
    }
  }

  const cookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
  if (cookies.length > 0) {
    out.delete("set-cookie");
    for (const cookie of cookies) {
      out.append("set-cookie", cookie.replace(/;\s*Domain=[^;]+/i, "").replace(/;\s*Secure/i, "; Secure"));
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: out,
  });
}
