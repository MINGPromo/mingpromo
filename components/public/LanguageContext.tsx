"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    getLocaleFromPathname,
    localizeHref,
    type AppLocale,
} from "@/lib/locale-path";

type Locale = AppLocale;

interface LanguageContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (en: string, id?: string) => string;
    localizePath: (href: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
    locale: "en",
    setLocale: () => {},
    t: (en) => en,
    localizePath: (href) => href,
});

export function LanguageProvider({
    children,
    initialLocale = "en",
}: {
    children: React.ReactNode;
    initialLocale?: Locale;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [locale, setLocaleState] = useState<Locale>(initialLocale);

    useEffect(() => {
        if (!pathname) return;
        const pathLocale = getLocaleFromPathname(pathname);
        setLocaleState(pathLocale);
        if (typeof document !== "undefined") {
            document.documentElement.lang = pathLocale;
        }
    }, [pathname]);

    const setLocale = (nextLocale: Locale) => {
        if (nextLocale === locale) return;
        setLocaleState(nextLocale);
        if (typeof document !== "undefined") {
            document.documentElement.lang = nextLocale;
        }
        const currentPath = pathname || "/";
        const targetPath = localizeHref(currentPath, nextLocale);
        const search = typeof window !== "undefined" ? window.location.search : "";
        const hash = typeof window !== "undefined" ? window.location.hash : "";
        router.push(`${targetPath}${search}${hash}`);
    };

    const t = (en: string, id?: string) => {
        if (locale === "id" && id) return id;
        return en;
    };

    const localizePath = (href: string) => localizeHref(href, locale);

    return (
        <LanguageContext.Provider value={{ locale, setLocale, t, localizePath }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function PreviewLanguageProvider({
    children,
    locale,
    onChangeLocale,
}: {
    children: React.ReactNode;
    locale: Locale;
    onChangeLocale?: (locale: Locale) => void;
}) {
    const t = (en: string, id?: string) => {
        if (locale === "id" && id) return id;
        return en;
    };

    const localizePath = (href: string) => localizeHref(href, locale);
    const setLocale = (nextLocale: Locale) => {
        onChangeLocale?.(nextLocale);
    };

    return (
        <LanguageContext.Provider value={{ locale, setLocale, t, localizePath }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    return useContext(LanguageContext);
}
