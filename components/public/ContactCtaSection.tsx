"use client";

import React from "react";
import { useLanguage } from "./LanguageContext";

export interface ContactCtaData {
    titleEn?: string | null;
    titleId?: string | null;
    emphasisEn?: string | null;
    emphasisId?: string | null;
    descEn?: string | null;
    descId?: string | null;
    buttonLabelEn?: string | null;
    buttonLabelId?: string | null;
    buttonHref?: string | null;
}

export function ContactCtaSection({
    data,
    forcedLang,
    embedded = false,
}: {
    data?: ContactCtaData | null;
    forcedLang?: "en" | "id";
    embedded?: boolean;
}) {
    const { t: contextT } = useLanguage();
    const t = (en: string, id: string) => {
        if (forcedLang) return forcedLang === "id" && id ? id : en;
        return contextT(en, id);
    };

    const WrapperTag = embedded ? "div" : "section";

    return (
        <WrapperTag
            className={embedded ? "cta-page-wrapper is-embedded" : "snap-section cta-page-wrapper"}
            id="contact"
            data-nav-theme="dark"
            aria-label="Call to Action Section"
        >
            <div className="cta-inner">
                <h2 className="cta-headline">
                    <span>{t(data?.titleEn || "Your city,", data?.titleId || "Kota Anda,")}</span>
                    <br />
                    <i>{t(data?.emphasisEn || "our stage.", data?.emphasisId || "panggung kami.")}</i>
                </h2>
                <p className="cta-desc">
                    <span>
                        {t(
                            data?.descEn ||
                                "Tell us about your brand and campaign goals – our team will put together the best mix of OOH, DOOH, and mobile ads to reach them.",
                            data?.descId ||
                                "Ceritakan tujuan brand dan kampanye Anda – tim kami akan menyusun kombinasi OOH, DOOH, dan iklan bergerak terbaik untuk menjangkaunya."
                        )}
                    </span>
                </p>
                <a className="cta-btn" id="ctaProposalBtn" href={data?.buttonHref || "#solution-finder"}>
                    <span>{t(data?.buttonLabelEn || "Request a Proposal >", data?.buttonLabelId || "Minta Proposal >")}</span>
                </a>
            </div>
        </WrapperTag>
    );
}

