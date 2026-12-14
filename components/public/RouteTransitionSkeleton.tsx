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
        setShowBar(false);
        setProgress(0);

        // Show skeleton first, then reveal and animate the top loading bar
        barDelayRef.current = window.setTimeout(() => {
            if (!isNavigatingRef.current) return;
            setShowBar(true);
            setProgress(18);
            trickleRef.current = window.setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 88) return prev;
                    const step = prev < 50 ? 11 : prev < 75 ? 5 : 2;
                    return Math.min(88, prev + step);
                });
            }, 160);
        }, 120);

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
        <div
            className={`ming-route-skeleton ming-route-skeleton--overlay${closing ? " is-closing" : ""}`}
            aria-busy="true"
            aria-label="Loading page"
        >
            {showBar && (
                <div className="ming-nav-progress" aria-hidden="true">
                    <div
                        className="ming-nav-progress-bar"
                        style={{ transform: `scaleX(${progress / 100})` }}
                    />
                </div>
            )}

            <div className="ming-sk-nav">
                <div className="ming-sk-logo ming-sk-shimmer" />
                <div className="ming-sk-nav-links">
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                    <div className="ming-sk-nav-link ming-sk-shimmer" />
                </div>
                <div className="ming-sk-nav-cta ming-sk-shimmer" />
            </div>

            <div className="ming-sk-hero">
                <div className="ming-sk-pill ming-sk-shimmer" />
                <div className="ming-sk-title ming-sk-shimmer" />
                <div className="ming-sk-subtitle ming-sk-shimmer" />
                <div className="ming-sk-actions">
                    <div className="ming-sk-btn ming-sk-shimmer" />
                    <div className="ming-sk-btn ming-sk-shimmer" />
                </div>
            </div>

            <div className="ming-sk-grid">
                {[0, 1, 2].map((item) => (
                    <div key={item} className="ming-sk-card">
                        <div className="ming-sk-card-media ming-sk-shimmer" />
                        <div className="ming-sk-card-line ming-sk-shimmer" />
                        <div className="ming-sk-card-line short ming-sk-shimmer" />
                    </div>
                ))}
            </div>
        </div>
    );
}
