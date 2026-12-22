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
import { RouteTransitionSkeleton } from "@/components/public/RouteTransitionSkeleton";
import { AnalyticsTracker } from "@/components/public/AnalyticsTracker";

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
                <Suspense fallback={null}>
                    <RouteTransitionSkeleton />
                    <AnalyticsTracker />
                </Suspense>
                {children}
            </FooterConfigProvider>
        </LanguageProvider>
    );
}

