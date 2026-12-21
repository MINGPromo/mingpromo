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

    // 301 Redirect legacy static blog HTML URLs (/blog/*.html -> /blog/*)
    if (/^\/(?:(id|en)\/)?blog\/.+\.html$/i.test(pathname)) {
        const targetUrl = request.nextUrl.clone();
        const isId = pathname.startsWith("/id/");
        const unprefixed = pathname.startsWith("/en/") ? stripLocalePrefix(pathname) : pathname;
        const withoutHtml = unprefixed.replace(/\.html$/i, "");

        let nextPath: string;
        if (withoutHtml === "/blog/blog" || withoutHtml === "/blog/index" || withoutHtml === "/id/blog/blog" || withoutHtml === "/id/blog/index") {
            nextPath = isId ? "/id/blog" : "/blog";
        } else if (
            withoutHtml === "/blog/mobile-led-transformers-inovasi-terbaru-ming-promotion-untuk-aktivasi-brand-yang-lebih-efektif" ||
            withoutHtml === "/id/blog/mobile-led-transformers-inovasi-terbaru-ming-promotion-untuk-aktivasi-brand-yang-lebih-efektif"
        ) {
            nextPath = `${isId ? "/id" : ""}/blog/mobile-led-transformers-inovasi-terbaru-ming-promotion-untuk-aktivasi-brand-yang-lebih-efektif-1`;
        } else {
            nextPath = withoutHtml;
        }

        targetUrl.pathname = nextPath;
        return NextResponse.redirect(targetUrl, { status: 301 });
    }

    // Redirect explicit /en prefix to unprefixed default URL (301 for canonical SEO)
    if (pathname === "/en" || pathname.startsWith("/en/")) {
        const targetUrl = request.nextUrl.clone();
        targetUrl.pathname = stripLocalePrefix(pathname);
        return NextResponse.redirect(targetUrl, { status: 301 });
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
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|assets/|uploads/|api/|.*\\..*).*)",
        "/blog/:path*.html",
        "/id/blog/:path*.html",
        "/en/blog/:path*.html",
    ],
};
