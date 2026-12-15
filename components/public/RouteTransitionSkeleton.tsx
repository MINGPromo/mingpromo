"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteTransitionSkeleton() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [active, setActive] = useState(false);
    const [closing, setClosing] = useState(false);
    const [showBar, setShowBar] = useState(false);
    const [progress, setProgress] = useState(0);

    const barDelayRef = useRef<number | null>(null);
    const trickleRef = useRef<number | null>(null);
    const hideRef = useRef<number | null>(null);
    const failsafeRef = useRef<number | null>(null);
    const isNavigatingRef = useRef(false);
    const lastRouteRef = useRef("");

    const clearTimers = useCallback(() => {
        if (barDelayRef.current !== null) {
            window.clearTimeout(barDelayRef.current);
            barDelayRef.current = null;
        }
        if (trickleRef.current !== null) {
            window.clearInterval(trickleRef.current);
            trickleRef.current = null;
        }
        if (hideRef.current !== null) {
            window.clearTimeout(hideRef.current);
            hideRef.current = null;
        }
        if (failsafeRef.current !== null) {
            window.clearTimeout(failsafeRef.current);
            failsafeRef.current = null;
        }
    }, []);

    const finishTransition = useCallback(() => {
        if (!isNavigatingRef.current) return;
        isNavigatingRef.current = false;
        clearTimers();
        setShowBar(true);
        setProgress(100);
        setClosing(true);

        hideRef.current = window.setTimeout(() => {
            setActive(false);
            setClosing(false);
            setShowBar(false);
            setProgress(0);
        }, 200);
    }, [clearTimers]);

    const startTransition = useCallback(() => {
        clearTimers();
        isNavigatingRef.current = true;
        setClosing(false);
        setActive(true);
        setShowBar(true);
        setProgress(18);

        trickleRef.current = window.setInterval(() => {
            setProgress((prev) => {
                if (prev >= 90) return prev;
                const step = prev < 50 ? 11 : prev < 75 ? 5 : 2;
                return Math.min(90, prev + step);
            });
        }, 160);

        failsafeRef.current = window.setTimeout(() => {
            finishTransition();
        }, 10000);
    }, [clearTimers, finishTransition]);

    useEffect(() => {
        if (typeof window !== "undefined") {
            lastRouteRef.current = `${window.location.pathname}${window.location.search}`;
        }
        finishTransition();
    }, [pathname, searchParams, finishTransition]);

    useEffect(() => {
        const handleDocumentClick = (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            const target = event.target as HTMLElement | null;
            const anchor = target?.closest("a");
            if (!anchor) return;

            const rawHref = anchor.getAttribute("href");
            if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
                return;
            }
            if (anchor.target && anchor.target !== "_self") return;
            if (anchor.hasAttribute("download")) return;

            let nextUrl: URL;
            try {
                nextUrl = new URL(anchor.href, window.location.href);
            } catch {
                return;
            }

            if (nextUrl.origin !== window.location.origin) return;
            if (nextUrl.pathname.startsWith("/dashboard") || nextUrl.pathname.startsWith("/login")) return;

            const currentFull = `${window.location.pathname}${window.location.search}`;
            const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
            if (currentFull === nextFull) return;

            startTransition();
        };

        lastRouteRef.current = `${window.location.pathname}${window.location.search}`;

        const handlePopState = () => {
            const nextFull = `${window.location.pathname}${window.location.search}`;
            if (nextFull === lastRouteRef.current) return;
            startTransition();
        };

        document.addEventListener("click", handleDocumentClick, true);
        window.addEventListener("popstate", handlePopState);
        return () => {
            document.removeEventListener("click", handleDocumentClick, true);
            window.removeEventListener("popstate", handlePopState);
            clearTimers();
        };
    }, [startTransition, clearTimers]);

    if (!active) return null;

    return (
        <>
            {showBar && (
                <div className="ming-nav-progress" aria-hidden="true">
                    <div
                        className="ming-nav-progress-bar"
                        style={{ transform: `scaleX(${progress / 100})` }}
                    />
                </div>
            )}
            <div
                className={`ming-route-splash${closing ? " is-closing" : ""}`}
                aria-busy="true"
                aria-label="Loading page"
            >
                <div className="ming-route-splash-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/assets/logos/LOGO%20ONLY%20ALT-01%20(2).png"
                        alt="MING Media Promotion"
                        className="ming-route-splash-logo"
                    />
                    <div className="ming-route-splash-track" aria-hidden="true">
                        <div
                            className="ming-route-splash-fill"
                            style={{ transform: `scaleX(${Math.max(0.12, progress / 100)})` }}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
