import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/jwt";

const PROTECTED = [
  "/practice",
  "/training",
  "/simulation",
  "/english",
  "/knowledge",
  "/leaderboard",
  "/profile",
  "/onboarding",
  "/sessions",
  "/notes",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session && PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    // 生产环境通过 Caddy 反向代理：Next 的 request.nextUrl 可能是内部地址
    // (https://localhost:3001)，直接重定向会把浏览器送到本机 localhost。
    // 优先使用 Caddy 传入的 X-Forwarded-*，本地开发则回退到请求自身的 host/protocol。
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const host = forwardedHost || request.headers.get("host") || request.nextUrl.host;
    const proto = forwardedProto || request.nextUrl.protocol.replace(":", "");
    const url = new URL(`${proto}://${host}/login`);
    url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  // 不在 middleware 里把“有 token”当成“用户仍然存在”。
  // token 可能对应已被 seed/删除的用户：/practice 会由 layout 查到用户不存在而跳 /login，
  // 如果 middleware 又把 /login 踢回 /practice，就会形成 ERR_TOO_MANY_REDIRECTS。
  // /login 与 /register 自己会用 getCurrentUser() 做数据库校验，有效用户仍会被送回 /practice。
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)"],
};
