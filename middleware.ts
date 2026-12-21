import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { stripLocalePrefix } from "@/lib/locale-path";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

const LEGACY_PRODUCT_REDIRECTS: Record<string, string> = {
    "/mobile-led-ming-promotion.html": "/solutions/the-movement/mobile-led",
    "/adsman-ming-promotion.html": "/solutions/the-movement/adsman",
    "/mobile-showcase-ming-promotion.html": "/solutions/the-experience/mobile-showcase",
    "/mobile-led-transformer-ming.html": "/solutions/the-experience/mobile-transformer",
};

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const isDashboard = pathname.startsWith("/dashboard");
    const isLogin = pathname.startsWith("/login");

    if (isDashboard) {
        const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
        const verified = await verifySessionToken(sessionToken);
        if (!verified) {
            const redirectRes = NextResponse.redirect(new URL("/login", request.url));
            if (sessionToken) {
                redirectRes.cookies.delete(SESSION_COOKIE_NAME);
            }
            return redirectRes;
        }
    }

    if (isDashboard || isLogin) {
        const res = NextResponse.next();
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
        return res;
    }

    // 301 Redirect legacy landing page URLs (/index.html, /index.php, /Home.html, /About-us.html -> /)
    if (/^\/(?:(id|en)\/)?(?:index\.(?:html|php)|home\.html|about-us\.html)$/i.test(pathname)) {
        const targetUrl = request.nextUrl.clone();
        const isId = /^\/id\//i.test(pathname);
        targetUrl.pathname = isId ? "/id" : "/";
        return NextResponse.redirect(targetUrl, { status: 301 });
    }

    // 301 Redirect legacy root blog index (/Blog.html -> /blog)
    if (/^\/(?:(id|en)\/)?blog\.html$/i.test(pathname)) {
        const targetUrl = request.nextUrl.clone();
        const isId = /^\/id\//i.test(pathname);
        targetUrl.pathname = isId ? "/id/blog" : "/blog";
        return NextResponse.redirect(targetUrl, { status: 301 });
    }

    // 301 Redirect legacy product HTML URLs (Mobile LED, Adsman, Mobile Showcase, Mobile Transformer)
    const normalizedLegacyPath = pathname.replace(/^\/(?:id|en)(?=\/)/i, "").toLowerCase();
    const legacyProductTarget = LEGACY_PRODUCT_REDIRECTS[normalizedLegacyPath];
    if (legacyProductTarget) {
        const targetUrl = request.nextUrl.clone();
        const isId = /^\/id\//i.test(pathname);
        targetUrl.pathname = isId ? `/id${legacyProductTarget}` : legacyProductTarget;
        return NextResponse.redirect(targetUrl, { status: 301 });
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
        "/index.html",
        "/index.php",
        "/home.html",
        "/Home.html",
        "/About-us.html",
        "/about-us.html",
        "/Blog.html",
        "/blog.html",
        "/id/index.html",
        "/id/index.php",
        "/id/home.html",
        "/id/Home.html",
        "/id/About-us.html",
        "/id/about-us.html",
        "/id/Blog.html",
        "/id/blog.html",
        "/en/index.html",
        "/en/index.php",
        "/en/home.html",
        "/en/Home.html",
        "/en/About-us.html",
        "/en/about-us.html",
        "/en/Blog.html",
        "/en/blog.html",
        "/Mobile-LED-MING-Promotion.html",
        "/mobile-led-ming-promotion.html",
        "/Adsman-MING-Promotion.html",
        "/adsman-ming-promotion.html",
        "/Mobile-showcase-MING-Promotion.html",
        "/Mobile-Showcase-MING-Promotion.html",
        "/mobile-showcase-ming-promotion.html",
        "/Mobile-LED-Transformer-MING.html",
        "/mobile-led-transformer-ming.html",
        "/id/Mobile-LED-MING-Promotion.html",
        "/id/mobile-led-ming-promotion.html",
        "/id/Adsman-MING-Promotion.html",
        "/id/adsman-ming-promotion.html",
        "/id/Mobile-showcase-MING-Promotion.html",
        "/id/mobile-showcase-ming-promotion.html",
        "/id/Mobile-LED-Transformer-MING.html",
        "/id/mobile-led-transformer-ming.html",
        "/en/Mobile-LED-MING-Promotion.html",
        "/en/mobile-led-ming-promotion.html",
        "/en/Adsman-MING-Promotion.html",
        "/en/adsman-ming-promotion.html",
        "/en/Mobile-showcase-MING-Promotion.html",
        "/en/mobile-showcase-ming-promotion.html",
        "/en/Mobile-LED-Transformer-MING.html",
        "/en/mobile-led-transformer-ming.html",
    ],
};
