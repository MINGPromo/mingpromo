"use client";

import Image from "next/image";
import Link from "next/link";
import "@/styles/pages/about-page.css";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { useLanguage } from "@/components/public/LanguageContext";
import type { SolutionNavLink } from "@/lib/solution-types";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export function AboutPageView({
  solutionLinks,
  typographyPresets = [],
  careerHref,
  sitemapHref,
}: {
  solutionLinks: SolutionNavLink[];
  typographyPresets?: TypographyPresetItem[];
  careerHref?: string;
  sitemapHref?: string;
}) {
  const { t, localizePath } = useLanguage();

  const whoParagraphs = [
    t(
      "Every campaign starts with a goal. Maybe you want more people to recognize your brand, introduce a new product, reach shoppers near retail destinations or create an experience people will remember.",
      "Setiap kampanye dimulai dari sebuah tujuan. Mungkin Anda ingin lebih banyak orang mengenal brand Anda, memperkenalkan produk baru, menjangkau pembeli di sekitar area ritel, atau menciptakan pengalaman yang tak terlupakan."
    ),
    t(
      "MING Promotion brings together five advertising ecosystems to help you find the right approach.",
      "MING Promotion menghadirkan lima ekosistem periklanan untuk membantu Anda menemukan pendekatan yang paling tepat."
    ),
    t(
      "From static and digital out-of-home advertising to mobile media, experiential marketing and audience insights, our solutions are designed to support different campaign objectives, locations and audience environments.",
      "Dari periklanan luar ruang statis dan digital hingga media bergerak, pemasaran eksperiensial, serta wawasan audiens, solusi kami dirancang untuk mendukung berbagai tujuan kampanye, lokasi, dan lingkungan audiens."
    ),
    t(
      "Explore each solution to discover how your brand can connect with people beyond traditional advertising channels.",
      "Jelajahi setiap solusi untuk menemukan bagaimana brand Anda dapat terhubung dengan audiens melampaui kanal periklanan tradisional."
    ),
  ];

  return (
    <div className="about-page-root">
      <SiteHeader active="about" solutionLinks={solutionLinks} />

      <main>
        {/* SECTION 1: HERO */}
        <section
          className="about-hero"
          data-nav-theme="dark"
          style={{
            backgroundImage: "url('/assets/media/eco-the-roadside.webp')",
          }}
        >
          <div className="about-hero-overlay" aria-hidden="true" />
          <div className="about-hero-inner">
            <div className="about-hero-content">
              <h1
                className="about-hero-title"
                style={resolveTypographyStyle("3xl", typographyPresets)}
              >
                {t("Beyond Spaces.", "Melampaui Ruang.")}
                <br />
                {t("Beyond", "Melampaui")}{" "}
                <em>{t("Visibility.", "Visibilitas.")}</em>
              </h1>
              <p
                className="about-hero-subtitle"
                style={resolveTypographyStyle("lg", typographyPresets)}
              >
                {t(
                  "Since 1999, MING has been connecting brand with audiences through innovative OOH & DOOH",
                  "Sejak 1999, MING menghubungkan brand dengan audiens melalui inovasi OOH & DOOH"
                )}
              </p>
              <div className="about-hero-actions">
                <a href="#who-we-are" className="about-btn about-btn-teal">
                  {t("Explore Our Story", "Jelajahi Cerita Kami")}
                </a>
                <Link
                  href={localizePath("/our-solution")}
                  className="about-btn about-btn-ghost"
                >
                  {t("Discover Our Solutions", "Temukan Solusi Kami")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: WHO WE ARE */}
        <section
          className="about-who-section"
          id="who-we-are"
          aria-labelledby="about-who-heading"
        >
          <div className="about-who-grid">
            <div className="about-who-copy">
              <p className="about-eyebrow">{t("Who We Are", "Tentang Kami")}</p>
              <h2
                id="about-who-heading"
                className="about-who-heading"
                style={resolveTypographyStyle("2xl", typographyPresets)}
              >
                {t("A Growing", "Kehadiran yang")}{" "}
                <em>{t("Presence Across", "Terus Tumbuh di")}</em>{" "}
                {t("Indonesia.", "Indonesia.")}
              </h2>
              <div className="about-who-paragraphs">
                {whoParagraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    style={resolveTypographyStyle("md", typographyPresets)}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="about-who-media">
              <Image
                src="/assets/media/about-who-we-are.webp"
                alt={t(
                  "MING Promotion LED banner installations across Jakarta",
                  "Instalasi banner LED MING Promotion di Indonesia"
                )}
                fill
                sizes="(max-width: 960px) 100vw, 54vw"
                priority
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter
        solutionLinks={solutionLinks}
        footerLinks={{ careerUrl: careerHref, sitemapUrl: sitemapHref }}
      />
    </div>
  );
}
