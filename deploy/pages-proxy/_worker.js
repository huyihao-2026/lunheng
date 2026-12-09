const WORKER_ORIGIN = "https://lunheng.lunheng.workers.dev";
const WORKER_HOST = new URL(WORKER_ORIGIN).hostname;

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const target = new URL(request.url);
    target.hostname = WORKER_HOST;
    target.protocol = "https:";
    target.port = "";

    const headers = new Headers(request.headers);
    headers.set("x-forwarded-host", incoming.host);
    headers.set("x-forwarded-proto", incoming.protocol.replace(":", ""));
    if (headers.has("origin")) headers.set("origin", WORKER_ORIGIN);
    if (headers.has("referer")) headers.set("referer", `${WORKER_ORIGIN}${incoming.pathname}${incoming.search}`);

    const hasBody = !["GET", "HEAD"].includes(request.method);
    const response = await fetch(target.toString(), {
      method: request.method,
      headers,
      body: hasBody ? request.body : undefined,
      redirect: "manual",
    });

    const out = new Headers(response.headers);
    const location = out.get("location");
    if (location) {
      try {
        const loc = new URL(location, WORKER_ORIGIN);
        if (loc.hostname === WORKER_HOST) {
          loc.protocol = "https:";
          loc.host = incoming.host;
          out.set("location", loc.toString());
        }
      } catch {
        // leave relative locations alone
      }
    }

    const cookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
    if (cookies.length > 0) {
      out.delete("set-cookie");
      for (const cookie of cookies) {
        out.append("set-cookie", cookie.replace(/;\s*Domain=[^;]+/i, ""));
      }
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: out,
    });
  },
};
