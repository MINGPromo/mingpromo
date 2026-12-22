"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    resetMingIntro?: () => void;
  }
}

const SESSION_KEY = "ming_intro_session_seen";

export function CinematicIntro() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Only run on public pages, never in dashboard or login
    if (pathname?.startsWith("/dashboard") || pathname?.startsWith("/login")) {
      return;
    }

    const root = document.documentElement;

    window.resetMingIntro = () => {
      try {
        sessionStorage.removeItem(SESSION_KEY);
        console.log("✓ MING Intro session reset. Reload page to replay intro animation.");
      } catch {
        // Ignore storage errors
      }
    };

    const urlParams = new URLSearchParams(window.location.search);
    const targetHash = window.location.hash;
    const forceReplay = urlParams.has("replay-intro") || urlParams.has("intro");
    const hasTargetSection =
      Boolean(targetHash) && targetHash !== "#" && targetHash !== "#hero" && targetHash !== "#top";
    const hasSecParam = urlParams.has("sec") || urlParams.has("section");
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let alreadySeenInSession = false;
    try {
      alreadySeenInSession = sessionStorage.getItem(SESSION_KEY) === "true";
    } catch {
      alreadySeenInSession = false;
    }

    const purgeIntro = () => {
      root.classList.remove("mi-intro", "mi-header-on", "mi-nav-in", "mi-reveal");
    };

    if (
      (alreadySeenInSession && !forceReplay) ||
      urlParams.has("no-intro") ||
      hasTargetSection ||
      hasSecParam ||
      prefersReducedMotion
    ) {
      purgeIntro();
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    root.classList.add("mi-intro");

    const blockKeys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
    const blockScroll = (e: Event) => {
      if (e.type !== "keydown" || blockKeys.includes((e as KeyboardEvent).key)) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", blockScroll);

    let failsafeTimeout: ReturnType<typeof setTimeout> | null = null;
    let checkTimeout: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (failsafeTimeout) clearTimeout(failsafeTimeout);
      if (checkTimeout) clearTimeout(checkTimeout);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockScroll);
      purgeIntro();
      document.dispatchEvent(new Event("ming:intro-done"));
    };

    failsafeTimeout = setTimeout(cleanup, 7500);

    const runAnimation = async (
      intro: HTMLElement,
      pillTarget: HTMLElement,
      realLogo: HTMLElement
    ) => {
      const curtain = intro.querySelector<HTMLElement>(".mi-curtain");
      const pill = intro.querySelector<HTMLElement>(".mi-pill");
      const logo = intro.querySelector<HTMLElement>(".mi-logo");
      const progress = intro.querySelector<HTMLElement>(".mi-progress");
      const bar = progress ? progress.querySelector<HTMLElement>("i") : null;
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

      if (!pill || !logo) {
        cleanup();
        return;
      }

      const imgs = Array.from(document.images).filter((img) => img.loading !== "lazy");
      let shown = 0;
      let loaded = false;

      if (bar) {
        const tick = () => {
          if (cancelled) return;
          const complete = imgs.filter((img) => img.complete).length;
          const target = loaded
            ? 1
            : Math.min(0.9, 0.12 + 0.78 * (complete / (imgs.length || 1)));
          shown += (target - shown) * 0.1;
          if (loaded && shown > 0.995) shown = 1;
          bar.style.transform = `scaleX(${shown.toFixed(3)})`;
          if (shown < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }

      const heroImg = document.querySelector<HTMLImageElement>(".hero-3d-img");
      const heroReady =
        !heroImg || heroImg.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              heroImg.addEventListener("load", () => res(), { once: true });
              heroImg.addEventListener("error", () => res(), { once: true });
            });
      const fontsReady =
        document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

      try {
        await Promise.race([Promise.all([heroReady, fontsReady]), wait(350)]);
        if (cancelled) return;
        loaded = true;
        await wait(Math.max(0, 250 - performance.now()));
        if (cancelled) return;

        const t0 = performance.now();
        while (shown < 1 && performance.now() - t0 < 180) {
          await wait(30);
          if (cancelled) return;
        }
        await wait(60);
        if (cancelled) return;

        const T = (x: number, y: number, s: number) => `translate(${x}px, ${y}px) scale(${s})`;
        const EASE_RISE = "cubic-bezier(0.7, 0, 0.2, 1)";
        const EASE_WIDE = "cubic-bezier(0.77, 0, 0.175, 1)";

        if (progress) {
          progress.animate(
            [
              { opacity: 1, transform: "translateY(0)" },
              { opacity: 0, transform: "translateY(8px)" },
            ],
            { duration: 380, easing: "ease", fill: "forwards" }
          );
        }

        const H = pillTarget.getBoundingClientRect();
        const L = realLogo.getBoundingClientRect();
        const radius = getComputedStyle(pillTarget).borderRadius;

        const first = logo.getBoundingClientRect();
        logo.style.animation = "none";
        logo.style.transformOrigin = "0 0";
        logo.style.transform = "none";
        logo.style.left = `${L.left}px`;
        logo.style.top = `${L.top}px`;

        const nat = logo.getBoundingClientRect();
        const baseLeft = L.left;
        const baseTop = L.top + (L.height - nat.height) / 2;
        logo.style.left = `${baseLeft}px`;
        logo.style.top = `${baseTop}px`;

        const s0 = first.width / (nat.width || 1);
        const tx0 = first.left - baseLeft;
        const ty0 = first.top - baseTop;
        const hCenter = H.left + H.width / 2;
        const tx1 = hCenter - nat.width / 2 - baseLeft;
        logo.style.transform = T(tx0, ty0, s0);

        const pad = Math.max(20, baseLeft - H.left);
        const w0 = nat.width + pad * 2;
        const l0 = hCenter - w0 / 2;
        const r0 = `${H.height / 2}px`;

        Object.assign(pill.style, {
          top: `${H.top}px`,
          height: `${H.height}px`,
          left: `${l0}px`,
          width: `${w0}px`,
          borderRadius: r0,
        });

        const rise = logo.animate(
          [{ transform: T(tx0, ty0, s0) }, { transform: T(tx1, 0, 1) }],
          { duration: 450, easing: EASE_RISE, fill: "forwards" }
        );

        await wait(240);
        if (cancelled) return;
        pill.animate(
          [
            { opacity: 0, transform: "scale(0.88)", filter: "blur(4px)" },
            { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
          ],
          { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
        await rise.finished;
        if (cancelled) return;

        const WIDE_MS = 480;
        const widen = pill.animate(
          [
            { left: `${l0}px`, width: `${w0}px`, borderRadius: r0 },
            { left: `${H.left}px`, width: `${H.width}px`, borderRadius: radius },
          ],
          { duration: WIDE_MS, easing: EASE_WIDE, fill: "forwards" }
        );

        logo.animate(
          [{ transform: T(tx1, 0, 1) }, { transform: T(0, 0, 1) }],
          { duration: WIDE_MS, easing: EASE_WIDE, fill: "forwards" }
        );

        setTimeout(() => {
          if (!cancelled) pill.classList.add("mi-shine");
        }, WIDE_MS * 0.45);
        await widen.finished;
        if (cancelled) return;

        root.classList.add("mi-header-on");
        logo.style.visibility = "hidden";
        root.classList.add("mi-nav-in");
        pill.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 280,
          easing: "ease",
          fill: "forwards",
        });

        await wait(160);
        if (cancelled) return;
        if (curtain) {
          curtain.style.pointerEvents = "none";
          root.classList.add("mi-reveal");
          curtain.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 450,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            fill: "forwards",
          });
        }

        await wait(650);
        if (!cancelled) cleanup();
      } catch {
        if (!cancelled) cleanup();
      }
    };

    const intro = document.getElementById("mingIntro");
    if (!intro) {
      cleanup();
      return;
    }

    let checkCount = 0;
    const maxChecks = 100;

    const waitForTarget = () => {
      if (cancelled) return;
      const pillTarget =
        document.getElementById("siteHeader") || document.querySelector<HTMLElement>(".nav-pill");
      const realLogo = pillTarget ? pillTarget.querySelector<HTMLElement>(".brand-logo") : null;

      if (pillTarget && realLogo && typeof Element.prototype.animate === "function") {
        void runAnimation(intro, pillTarget, realLogo);
      } else {
        checkCount += 1;
        if (checkCount < maxChecks) {
          checkTimeout = setTimeout(waitForTarget, 30);
        } else {
          cleanup();
        }
      }
    };

    waitForTarget();

    return () => {
      cancelled = true;
      if (failsafeTimeout) clearTimeout(failsafeTimeout);
      if (checkTimeout) clearTimeout(checkTimeout);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockScroll);
      purgeIntro();
    };
  }, [pathname]);

  return (
    <div id="mingIntro" aria-hidden="true">
      <div className="mi-curtain" />
      <div className="mi-stage">
        <div className="mi-pill" />
        <div className="mi-logo">
          <img
            src="/assets/logos/LOGO%20ONLY%20ALT-01%20(2).png"
            alt="MING Media Promotion"
            width={1460}
            height={420}
            className="brand-logo-mark"
          />
        </div>
        <div className="mi-progress">
          <i />
        </div>
      </div>
    </div>
  );
}
