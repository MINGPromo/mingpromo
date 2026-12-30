"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "./LanguageContext";
import type { SolutionNavLink } from "@/lib/solution-types";

const fallbackSolutions: SolutionNavLink[] = [
    { slug: "the-inside", badgeText: "THE INSIDE", navLabelEn: "Premium Mall Inventory", navLabelId: "Inventori Mall Premium" },
    { slug: "the-roadside", badgeText: "THE ROADSIDE", navLabelEn: "Roadside OOH & DOOH", navLabelId: "Roadside OOH & DOOH" },
    {
        slug: "the-movement",
        badgeText: "THE MOVEMENT",
        navLabelEn: "Mobile Ads",
        navLabelId: "Iklan Bergerak",
        products: [{ slug: "mobile-led", nameEn: "Mobile LED", nameId: "Mobile LED" }],
    },
    { slug: "the-experience", badgeText: "THE EXPERIENCE", navLabelEn: "Experiential & Activation", navLabelId: "Eksperiensial & Aktivasi" },
    { slug: "the-brain", badgeText: "THE BRAIN", navLabelEn: "OOH Measurement", navLabelId: "Pengukuran OOH" },
];

export function SiteHeader({ active = "home", solutionLinks }: { active?: string; solutionLinks?: SolutionNavLink[] } = {}) {
    const { locale, setLocale, t, localizePath } = useLanguage();
    const [scrolled, setScrolled] = useState(false);
    const [onDark, setOnDark] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileMenuView, setMobileMenuView] = useState<"main" | "solutions">("main");
    const [expandedCategorySlug, setExpandedCategorySlug] = useState<string | null>(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const headerRef = useRef<HTMLElement>(null);
    const mobileOurSolutionBtnRef = useRef<HTMLButtonElement>(null);
    const mobileSolutionsBackBtnRef = useRef<HTMLButtonElement>(null);
    const links = solutionLinks && solutionLinks.length > 0 ? solutionLinks : fallbackSolutions;
    const hasPublishedLinks = Boolean(solutionLinks?.length);

    const closeMobileDrawer = () => {
        setMobileOpen(false);
        setMobileMenuView("main");
        setExpandedCategorySlug(null);
    };

    useEffect(() => {
        if (!mobileOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [mobileOpen]);

    useEffect(() => {
        const darkSelector = '[data-nav-theme="dark"], .solutions-page-wrapper, .milestones-page-wrapper, .testimonial-page-wrapper, .cta-page-wrapper, .site-footer';
        let themeRaf: number | null = null;

        const updateNavTheme = () => {
            themeRaf = null;
            if (window.scrollY > 40) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }

            const siteHeader = headerRef.current;
            if (!siteHeader) return;

            const pillRect = siteHeader.getBoundingClientRect();
            const navCenterY = pillRect.height > 0 ? pillRect.top + pillRect.height / 2 : 46;
            const darkTargets = document.querySelectorAll(darkSelector);
            let isOverDark = false;

            for (let i = 0; i < darkTargets.length; i++) {
                const rect = darkTargets[i].getBoundingClientRect();
                if (rect.height > 0 && rect.top <= navCenterY && rect.bottom >= navCenterY) {
                    isOverDark = true;
                    break;
                }
            }

            setOnDark(isOverDark);
        };

        const scheduleNavTheme = () => {
            if (themeRaf === null) {
                themeRaf = window.requestAnimationFrame(updateNavTheme);
            }
        };

        window.addEventListener("scroll", scheduleNavTheme, { passive: true });
        window.addEventListener("resize", scheduleNavTheme, { passive: true });
        window.addEventListener("hashchange", scheduleNavTheme);
        updateNavTheme();

        return () => {
            window.removeEventListener("scroll", scheduleNavTheme);
            window.removeEventListener("resize", scheduleNavTheme);
            window.removeEventListener("hashchange", scheduleNavTheme);
            if (themeRaf !== null) cancelAnimationFrame(themeRaf);
        };
    }, []);

    return (
        <>
            <header className="header-container" id="siteHeaderWrapper">
                <nav
                    ref={headerRef}
                    className={`nav-pill ${scrolled ? "scrolled" : ""} ${onDark ? "on-dark" : ""}`}
                    id="siteHeader"
                    data-active={active}
                    style={{
                        backdropFilter: "blur(24px) saturate(180%)",
                        WebkitBackdropFilter: "blur(24px) saturate(180%)",
                    }}
                    aria-label="Main Navigation"
                >
                    {/* Brand / Logo */}
                    <Link href={localizePath("/")} className="brand-logo" aria-label="MING Media Promotion">
                        <Image
                            src={
                                onDark && !mobileOpen
                                    ? "/assets/logos/logo-alt-white.png"
                                    : "/assets/logos/LOGO%20ONLY%20ALT-01%20(2).png"
                            }
                            alt="MING Media Promotion"
                            width={1460}
                            height={420}
                            className="brand-logo-mark"
                            priority
                        />
                    </Link>

                    {/* Center Navigation Links */}
                    <ul className="nav-menu">
                        <li
                            className={`nav-item has-dropdown ${dropdownOpen ? "open" : ""}`}
                            onMouseEnter={() => setDropdownOpen(true)}
                            onMouseLeave={() => setDropdownOpen(false)}
                        >
                            <Link
                                href={localizePath("/our-solution")}
                                className="nav-link dropdown-toggle"
                            >
                                <span>{t("Our Solution ▾", "Solusi Kami ▾")}</span>
                            </Link>
                            <div className="dropdown-menu">
                                {links.map((item) => {
                                    const subProducts = (item.products ?? []).filter((p) => p.slug);
                                    const baseHref = localizePath(hasPublishedLinks ? `/solutions/${item.slug}` : "/solutions");
                                    if (subProducts.length > 0) {
                                        return (
                                            <div className="dropdown-submenu" key={item.slug}>
                                                <Link href={baseHref} className="dropdown-item">
                                                    <span>{item.badgeText}</span>
                                                    <span className="sub-arrow">▸</span>
                                                </Link>
                                                <div className="submenu-flyout">
                                                    <div
                                                        className={`submenu-flyout-list${subProducts.length >= 8 ? " is-multi-col" : ""}`}
                                                    >
                                                        {subProducts.map((prod) => (
                                                            <Link
                                                                key={prod.slug}
                                                                href={localizePath(`/solutions/${item.slug}/${encodeURIComponent(prod.slug!)}`)}
                                                                title={t(prod.nameEn, prod.nameId)}
                                                            >
                                                                {t(prod.nameEn, prod.nameId)}
                                                            </Link>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return (
                                        <Link href={baseHref} className="dropdown-item" key={item.slug}>
                                            <span>{item.badgeText}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </li>
                        <li className="nav-item">
                            <Link href={localizePath("/our-client")} className={`nav-link ${active === "clients" ? "active" : ""}`}>
                                {t("Our Client", "Klien Kami")}
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link href={localizePath("/insight")} className={`nav-link ${active === "insight" ? "is-active" : ""}`}>
                                {t("Insight", "Wawasan")}
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link href={localizePath("/about")} className={`nav-link ${active === "about" ? "active" : ""}`}>
                                {t("About Us", "Tentang Kami")}
                            </Link>
                        </li>
                    </ul>

                    {/* Right Side: Language Toggle & CTA Button */}
                    <div className="nav-actions">
                        <div className="lang-selector" role="group" aria-label="Language selection">
                            <span
                                className={`lang-opt ${locale === "en" ? "active" : ""}`}
                                onClick={() => setLocale("en")}
                                style={{ cursor: "pointer" }}
                            >
                                EN
                            </span>
                            <span className="lang-divider">/</span>
                            <span
                                className={`lang-opt ${locale === "id" ? "active" : ""}`}
                                onClick={() => setLocale("id")}
                                style={{ cursor: "pointer" }}
                            >
                                IND
                            </span>
                        </div>

                        <Link href={localizePath("/contact")} className="btn-contact">
                            {t("Contact Us!", "Hubungi Kami!")}
                        </Link>

                        {/* Mobile Hamburger Toggle */}
                        <button
                            className={`mobile-toggle${mobileOpen ? " is-open" : ""}`}
                            id="mobileToggle"
                            aria-label={mobileOpen ? "Close menu" : "Open menu"}
                            aria-expanded={mobileOpen}
                            onClick={() => {
                                if (mobileOpen) closeMobileDrawer();
                                else {
                                    setMobileMenuView("main");
                                    setMobileOpen(true);
                                }
                            }}
                        >
                            <span></span>
                            <span></span>
                            <span></span>
                        </button>
                    </div>
                </nav>
            </header>

            {/* Mobile Drawer Overlay (Slide / Drill-Down Submenu) */}
            <div className={`mobile-drawer ${mobileOpen ? "open" : ""}`} id="mobileDrawer">
                <div className="mobile-drawer-viewport">
                    <div
                        className="mobile-drawer-track"
                        style={{
                            transform: mobileMenuView === "solutions" ? "translateX(-50%)" : "translateX(0%)",
                        }}
                    >
                        {/* Panel 1: Main Menu */}
                        <div className="mobile-drawer-panel" aria-hidden={!mobileOpen || mobileMenuView !== "main"}>
                            <div className="mobile-main-links">
                                <Link href={localizePath("/")} className="mobile-nav-link" onClick={closeMobileDrawer}>
                                    {t("Home", "Beranda")}
                                </Link>
                                <button
                                    ref={mobileOurSolutionBtnRef}
                                    type="button"
                                    className="mobile-nav-trigger"
                                    onClick={() => {
                                        setMobileMenuView("solutions");
                                        requestAnimationFrame(() =>
                                            mobileSolutionsBackBtnRef.current?.focus({ preventScroll: true })
                                        );
                                    }}
                                >
                                    <span>{t("Our Solution", "Solusi Kami")}</span>
                                    <ChevronRight size={20} aria-hidden="true" />
                                </button>
                                <Link href={localizePath("/our-client")} className="mobile-nav-link" onClick={closeMobileDrawer}>
                                    {t("Our Client", "Klien Kami")}
                                </Link>
                                <Link href={localizePath("/insight")} className="mobile-nav-link" onClick={closeMobileDrawer}>
                                    {t("Insight", "Wawasan")}
                                </Link>
                                <Link href={localizePath("/about")} className="mobile-nav-link" onClick={closeMobileDrawer}>
                                    {t("About Us", "Tentang Kami")}
                                </Link>
                            </div>

                            <div className="mobile-drawer-footer">
                                <div className="mobile-lang-row">
                                    <span
                                        className={`lang-opt ${locale === "en" ? "active" : ""}`}
                                        onClick={() => {
                                            setLocale("en");
                                            closeMobileDrawer();
                                        }}
                                    >
                                        English
                                    </span>
                                    <span className="mobile-lang-sep">|</span>
                                    <span
                                        className={`lang-opt ${locale === "id" ? "active" : ""}`}
                                        onClick={() => {
                                            setLocale("id");
                                            closeMobileDrawer();
                                        }}
                                    >
                                        Indonesia
                                    </span>
                                </div>

                                <Link href={localizePath("/contact")} className="mobile-contact-btn" onClick={closeMobileDrawer}>
                                    {t("Contact Us!", "Hubungi Kami!")}
                                </Link>
                            </div>
                        </div>

                        {/* Panel 2: Our Solution Submenu */}
                        <div className="mobile-drawer-panel" aria-hidden={!mobileOpen || mobileMenuView !== "solutions"}>
                            <div className="mobile-submenu-header">
                                <button
                                    ref={mobileSolutionsBackBtnRef}
                                    type="button"
                                    className="mobile-back-btn"
                                    onClick={() => {
                                        setMobileMenuView("main");
                                        setExpandedCategorySlug(null);
                                        requestAnimationFrame(() =>
                                            mobileOurSolutionBtnRef.current?.focus({ preventScroll: true })
                                        );
                                    }}
                                >
                                    <ChevronLeft size={18} aria-hidden="true" />
                                    <span>{t("Back", "Kembali")}</span>
                                </button>
                                <span className="mobile-submenu-title">{t("Our Solution", "Solusi Kami")}</span>
                            </div>

                            <Link
                                href={localizePath("/our-solution")}
                                className="mobile-solutions-overview"
                                onClick={closeMobileDrawer}
                            >
                                <span>{t("View All Solutions", "Lihat Semua Solusi")}</span>
                                <ChevronRight size={16} aria-hidden="true" />
                            </Link>

                            <div className="mobile-solution-list">
                                {links.map((item) => {
                                    const products = (item.products ?? []).filter((p) => p.slug);
                                    const isExpanded = expandedCategorySlug === item.slug;
                                    return (
                                        <div className="mobile-solution-group" key={item.slug}>
                                            <div className="mobile-solution-cat-row">
                                                <Link
                                                    href={localizePath(hasPublishedLinks ? `/solutions/${item.slug}` : "/our-solution")}
                                                    className="mobile-solution-cat"
                                                    onClick={closeMobileDrawer}
                                                >
                                                    <span className="mobile-solution-badge">{item.badgeText}</span>
                                                    <span className="mobile-solution-sub">{t(item.navLabelEn, item.navLabelId)}</span>
                                                </Link>

                                                {products.length > 0 && (
                                                    <button
                                                        type="button"
                                                        className={`mobile-solution-toggle ${isExpanded ? "open" : ""}`}
                                                        aria-expanded={isExpanded}
                                                        aria-label={`Toggle ${item.badgeText} products`}
                                                        onClick={() =>
                                                            setExpandedCategorySlug((prev) =>
                                                                prev === item.slug ? null : item.slug
                                                            )
                                                        }
                                                    >
                                                        <ChevronDown size={18} aria-hidden="true" />
                                                    </button>
                                                )}
                                            </div>

                                            {products.length > 0 && (
                                                <div
                                                    className={`mobile-solution-products-wrap ${isExpanded ? "open" : ""}`}
                                                    aria-hidden={!isExpanded}
                                                >
                                                    <div className="mobile-solution-products-inner">
                                                        <div className="mobile-solution-products">
                                                            {products.map((prod) => (
                                                                <Link
                                                                    key={prod.slug}
                                                                    href={localizePath(`/solutions/${item.slug}/${encodeURIComponent(prod.slug!)}`)}
                                                                    className="mobile-solution-product-link"
                                                                    tabIndex={isExpanded ? undefined : -1}
                                                                    onClick={closeMobileDrawer}
                                                                >
                                                                    {t(prod.nameEn, prod.nameId)}
                                                                </Link>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
