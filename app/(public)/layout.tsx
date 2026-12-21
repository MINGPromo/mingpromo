import React, { Suspense } from "react";
import { headers } from "next/headers";
import "@/styles/base.css";
import "@/styles/header.css";
import "@/styles/footer.css";
import "@/styles/intro.css";
import "@/styles/pages/landing-hero.css";
import "@/styles/pages/solution-page.css";
import { LanguageProvider } from "@/components/public/LanguageContext";
import { FooterConfigProvider } from "@/components/public/FooterConfigContext";
import { getFooterConfig } from "@/lib/footer-server";
import { CinematicIntro } from "@/components/public/CinematicIntro";
import { RouteTransitionSkeleton } from "@/components/public/RouteTransitionSkeleton";
import { AnalyticsTracker } from "@/components/public/AnalyticsTracker";

const INTRO_PREPAINT_SCRIPT = `
(function() {
  try {
    var p = window.location.pathname || "";
    if (p.indexOf("/dashboard") === 0 || p.indexOf("/login") === 0) return;
    var q = new URLSearchParams(window.location.search);
    var h = window.location.hash;
    var force = q.has("replay-intro") || q.has("intro");
    var hasTarget = Boolean(h) && h !== "#" && h !== "#hero" && h !== "#top";
    var hasSec = q.has("sec") || q.has("section");
    var reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var seen = sessionStorage.getItem("ming_intro_session_seen") === "true";
    if ((seen && !force) || q.has("no-intro") || hasTarget || hasSec || reduced) return;
    document.documentElement.classList.add("mi-intro");
  } catch (e) {}
})();
`;

export default async function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [headerList, footerConfig] = await Promise.all([
        headers(),
        getFooterConfig(),
    ]);
    const initialLocale = headerList.get("x-ming-locale") === "id" ? "id" : "en";

    return (
        <LanguageProvider initialLocale={initialLocale}>
            <FooterConfigProvider config={footerConfig}>
                <script dangerouslySetInnerHTML={{ __html: INTRO_PREPAINT_SCRIPT }} />
                <Suspense fallback={null}>
                    <RouteTransitionSkeleton />
                    <AnalyticsTracker />
                </Suspense>
                <CinematicIntro />
                {children}
            </FooterConfigProvider>
        </LanguageProvider>
    );
}

