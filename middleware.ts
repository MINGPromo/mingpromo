import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { stripLocalePrefix } from "@/lib/locale-path";

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const session = request.cookies.get("ming_session");
    const isDashboard = pathname.startsWith("/dashboard");

    if (isDashboard && !session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (isDashboard || pathname.startsWith("/login")) {
        return NextResponse.next();
    }

    // Redirect explicit /en prefix to unprefixed default URL
    if (pathname === "/en" || pathname.startsWith("/en/")) {
        const targetUrl = request.nextUrl.clone();
        targetUrl.pathname = stripLocalePrefix(pathname);
        return NextResponse.redirect(targetUrl);
    }

    const requestHeaders = new Headers(request.headers);

    // Rewrite /id and /id/* to underlying unprefixed routes with x-ming-locale: id
    if (pathname === "/id" || pathname.startsWith("/id/")) {
        requestHeaders.set("x-ming-locale", "id");
        const rewriteUrl = request.nextUrl.clone();
        rewriteUrl.pathname = stripLocalePrefix(pathname);
        return NextResponse.rewrite(rewriteUrl, {
            request: { headers: requestHeaders },
        });
    }

    // Default public routes (English, unprefixed)
    requestHeaders.set("x-ming-locale", "en");
    return NextResponse.next({
        request: { headers: requestHeaders },
    });
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico|assets/|uploads/|api/|.*\\..*).*)"],
};
