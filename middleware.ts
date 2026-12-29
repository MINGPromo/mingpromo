import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { stripLocalePrefix } from "@/lib/locale-path";
import {
    normalizeRedirectSourcePath,
    type RedirectMap,
} from "@/lib/redirects";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

const EDGE_REDIRECT_TTL_MS = 5_000;
let edgeRedirectCache: { data: RedirectMap; expiresAt: number } | null = null;

async function fetchRedirectMapFromOrigin(baseUrl: string): Promise<RedirectMap | null> {
    const res = await fetch(`${baseUrl}/api/redirects/map`, {
        cache: "no-store",
        signal: AbortSignal.timeout(800),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { rules?: RedirectMap };
    return json.rules && typeof json.rules === "object" ? json.rules : {};
}

async function getCmsRedirectMap(request: NextRequest): Promise<RedirectMap> {
    const now = Date.now();
    if (edgeRedirectCache && edgeRedirectCache.expiresAt > now) {
        return edgeRedirectCache.data;
    }

    const port = process.env.PORT || "3000";
    const candidates = [`http://127.0.0.1:${port}`, request.nextUrl.origin];

    for (const baseUrl of candidates) {
        try {
            const rules = await fetchRedirectMapFromOrigin(baseUrl);
            if (rules) {
                edgeRedirectCache = {
                    data: rules,
                    expiresAt: now + EDGE_REDIRECT_TTL_MS,
                };
                return rules;
            }
        } catch {
            // Try next candidate
        }
    }

    return edgeRedirectCache?.data ?? {};
}

function resolveCmsRedirect(
    pathname: string,
    redirectMap: RedirectMap
): { destination: string; statusCode: 301 | 302 } | null {
    const normalized = normalizeRedirectSourcePath(pathname);
    if (!normalized) return null;

    const exact = redirectMap[normalized];
    if (exact) {
        return {
            destination: exact.destinationPath,
            statusCode: exact.statusCode,
        };
    }

    if (normalized.startsWith("/id/")) {
        const unprefixed = normalized.slice(3) || "/";
        const baseMatch = redirectMap[unprefixed];
        if (baseMatch) {
            const isExternal = /^https?:\/\//i.test(baseMatch.destinationPath);
            const dest = isExternal
                ? baseMatch.destinationPath
                : baseMatch.destinationPath === "/"
                    ? "/id"
                    : baseMatch.destinationPath.startsWith("/id/") || baseMatch.destinationPath === "/id"
                        ? baseMatch.destinationPath
                        : `/id${baseMatch.destinationPath}`;
            return {
                destination: dest,
                statusCode: baseMatch.statusCode,
            };
        }
    }

    return null;
}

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

    // 301 Redirect /solutions (and /id/solutions) to /our-solution
    if (/^\/(?:id\/)?solutions\/?$/i.test(pathname)) {
        const targetUrl = request.nextUrl.clone();
        const isId = /^\/id\//i.test(pathname);
        targetUrl.pathname = isId ? "/id/our-solution" : "/our-solution";
        return NextResponse.redirect(targetUrl, { status: 301 });
    }

    // 301 Redirect legacy nested case-study URLs (/solutions/:slug/:product/:caseStudy -> /case-study/:caseStudy)
    const legacyCaseStudyMatch = pathname.match(/^\/(id\/)?solutions\/[^/]+\/[^/]+\/([^/]+)\/?$/i);
    if (legacyCaseStudyMatch) {
        const targetUrl = request.nextUrl.clone();
        const isId = Boolean(legacyCaseStudyMatch[1]);
        const caseStudySlug = legacyCaseStudyMatch[2];
        targetUrl.pathname = `${isId ? "/id" : ""}/case-study/${caseStudySlug}`;
        return NextResponse.redirect(targetUrl, { status: 301 });
    }

    // Dynamic CMS-managed redirects (301 / 302)
    const cmsRedirectMap = await getCmsRedirectMap(request);
    const cmsRedirect = resolveCmsRedirect(pathname, cmsRedirectMap);
    if (cmsRedirect) {
        if (/^https?:\/\//i.test(cmsRedirect.destination)) {
            return NextResponse.redirect(cmsRedirect.destination, {
                status: cmsRedirect.statusCode,
            });
        }
        const targetUrl = new URL(cmsRedirect.destination, request.url);
        if (!targetUrl.search && request.nextUrl.search) {
            targetUrl.search = request.nextUrl.search;
        }
        return NextResponse.redirect(targetUrl, {
            status: cmsRedirect.statusCode,
        });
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
