"use client";

import React, { useRef, useState } from "react";
import { useLanguage } from "./LanguageContext";
import {
    defaultLandingSectionHeaders,
    type LandingSectionHeaderData,
} from "@/lib/landing-section-defaults";
import { resolveTypographyStyle, type TypographyPresetItem } from "@/lib/typography-defaults";

export interface QuizOptionItem {
    id?: string;
    val: string;
    labelEn: string;
    labelId: string;
    subEn: string;
    subId: string;
}

export interface QuizQuestionItem {
    id?: string;
    titleEn: string;
    titleId: string;
    subEn: string;
    subId: string;
    options: QuizOptionItem[];
}

const QUESTIONS: QuizQuestionItem[] = [
    {
        titleEn: "What is happening in your business?",
        titleId: "Apa yang sedang terjadi di bisnis Anda?",
        subEn: "Choose the situation closest to your campaign.",
        subId: "Pilih situasi yang paling mendekati kampanye Anda.",
        options: [
            { val: "launch", labelEn: "Launching a new product or service", labelId: "Peluncuran produk atau layanan baru", subEn: "I need people to notice something new quickly.", subId: "Saya ingin orang segera menyadari produk baru ini." },
            { val: "awareness", labelEn: "Building brand awareness", labelId: "Membangun brand awareness", subEn: "I want stronger visibility and repeated presence.", subId: "Saya butuh visibilitas kuat dan kehadiran berulang." },
            { val: "event", labelEn: "Promoting an event or moment", labelId: "Promosi event atau momentum khusus", subEn: "I need attention around a date, venue, or community moment.", subId: "Saya butuh atensi intensif seputar tanggal, venue, atau momen komunitas." },
            { val: "traffic", labelEn: "Driving people to a location", labelId: "Mengarahkan kunjungan ke lokasi", subEn: "I want to support store, mall, venue, or area visitation.", subId: "Saya ingin meningkatkan kunjungan ke toko, mall, atau lokasi tertentu." },
        ],
    },
    {
        titleEn: "What is your primary campaign objective?",
        titleId: "Apa tujuan utama kampanye Anda?",
        subEn: "Select the metric that matters most.",
        subId: "Pilih dampak yang paling Anda prioritaskan.",
        options: [
            { val: "reach", labelEn: "Maximum city-wide reach", labelId: "Jangkauan massal seluruh kota", subEn: "Broadest possible exposure along main commute lines.", subId: "Eksposur seluas mungkin di sepanjang jalur arteri kota." },
            { val: "engagement", labelEn: "High-dwell engagement", labelId: "Interaksi dan retensi tinggi", subEn: "Capturing consumers during leisure or shopping moments.", subId: "Menjangkau konsumen saat sedang santai atau berbelanja." },
            { val: "activation", labelEn: "Direct experiential activation", labelId: "Aktivasi pengalaman langsung", subEn: "Sampling, product trial, or interactive consumer touchpoints.", subId: "Uji coba produk, sampling, atau interaksi tatap muka." },
            { val: "prestige", labelEn: "Iconic brand prestige", labelId: "Prestise dan citra brand ikonik", subEn: "Unmissable landmark visual dominance.", subId: "Dominasi visual di lokasi ikonik perkotaan." },
        ],
    },
    {
        titleEn: "Where does your audience spend their time?",
        titleId: "Di mana audiens Anda beraktivitas?",
        subEn: "Pick their primary touchpoint.",
        subId: "Tentukan lingkungan utama mereka.",
        options: [
            { val: "mall", labelEn: "Premier shopping malls & lifestyle hubs", labelId: "Mall prestisius & pusat lifestyle", subEn: "High-intent consumers ready to browse and buy.", subId: "Konsumen siap belanja dengan daya beli tinggi." },
            { val: "roadside", labelEn: "Major arterial roads & toll corridors", labelId: "Jalan protokol & jalur tol arteri", subEn: "Daily commuters, drivers, and transit travelers.", subId: "Penglaju harian, pengendara, dan pengguna transportasi." },
            { val: "mobile", labelEn: "Scattered urban zones & event clusters", labelId: "Zona urban tersebar & klaster acara", subEn: "Dynamic audiences requiring mobile coverage.", subId: "Audiens dinamis yang membutuhkan kehadiran fleksibel." },
            { val: "transit", labelEn: "Transit stations & commuter hubs", labelId: "Stasiun transit & simpul komuter", subEn: "High-volume pedestrians on daily routines.", subId: "Arus pejalan kaki masif dalam perjalanan harian." },
        ],
    },
    {
        titleEn: "What execution format fits best?",
        titleId: "Format eksekusi apa yang paling sesuai?",
        subEn: "Choose your creative presentation.",
        subId: "Pilih cara penyampaian pesan kreatif Anda.",
        options: [
            { val: "dooh", labelEn: "Full-motion digital screens (DOOH)", labelId: "Layar digital animasi penuh (DOOH)", subEn: "Dynamic video content and daypart scheduling.", subId: "Konten video dinamis dengan rotasi terjadwal." },
            { val: "static", labelEn: "Continuous static dominance", labelId: "Dominasi statis eksklusif", subEn: "100% Share of Voice without rotating slots.", subId: "Kepemilikan slot tayang penuh 100% tanpa bergantian." },
            { val: "mobile_exp", labelEn: "Mobile LED & roving display", labelId: "Armada Mobile LED & display keliling", subEn: "Route-targeted roaming visibility.", subId: "Visibilitas berpindah dengan rute khusus target Anda." },
            { val: "activation_full", labelEn: "Experiential pop-up & stage", labelId: "Pop-up aktivasi interaktif & panggung", subEn: "Transforming spaces into immersive brand hubs.", subId: "Mengubah area publik menjadi ruang interaksi brand." },
        ],
    },
];

export function SolutionFinderSection({
    questions,
    header,
    forcedLang,
    typographyPresets = [],
}: {
    questions?: QuizQuestionItem[];
    header?: LandingSectionHeaderData | null;
    forcedLang?: "en" | "id";
    typographyPresets?: TypographyPresetItem[];
}) {
    const h = header ?? defaultLandingSectionHeaders.quiz;
    const { locale: contextLocale, t: contextT, localizePath } = useLanguage();
    const locale = forcedLang ?? contextLocale;
    const t = (en: string, id: string) => {
        if (forcedLang) return forcedLang === "id" && id ? id : en;
        return contextT(en, id);
    };
    const activeQuestions = questions && questions.length > 0 ? questions : QUESTIONS;
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({ 0: "launch" });
    const [contact, setContact] = useState("");
    const [contactError, setContactError] = useState(false);
    const contactInputRef = useRef<HTMLInputElement>(null);
    const [showResult, setShowResult] = useState(false);

    const handleSelectOption = (val: string) => {
        setAnswers((prev) => ({ ...prev, [step]: val }));
    };

    const handleNext = () => {
        if (!contact.trim()) {
            setContactError(true);
            contactInputRef.current?.focus();
            return;
        }
        setContactError(false);
        if (step < activeQuestions.length - 1) {
            setStep(step + 1);
        } else {
            setShowResult(true);
        }
    };

    const handleBack = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    const handleRestart = () => {
        setStep(0);
        setShowResult(false);
    };

    // Determine tailored recommendation across all 5 MING solutions
    const moment = answers[0] || "launch";
    const objective = answers[1] || "";
    const env = answers[2] || "mall";
    const format = answers[3] || "";

    const SOLUTION_RESULTS = {
        "the-inside": {
            slug: "the-inside",
            badge: "THE INSIDE",
            imageUrl: "/assets/media/eco-the-inside.webp",
            href: "/solutions/the-inside",
            titleEn: "THE INSIDE: Premium Mall Inventory",
            titleId: "THE INSIDE: Inventory Mall Premium",
            descEn: "Suspended digital atriums, giant LED screens, and elevator wraps in Indonesia's top shopping malls capture high-intent audiences directly at the point of decision.",
            descId: "Digital banner atrium gantung, giant LED, dan branding lift di pusat perbelanjaan terkemuka Indonesia menjangkau audiens tepat di titik pengambilan keputusan.",
            roleEn: "Role: High-Impact Retail Dominance",
            roleId: "Peran: Dominasi Ritel Berdampak Tinggi",
            envEn: "Environment: Premier Shopping Malls",
            envId: "Lingkungan: Pusat Perbelanjaan Premium",
            formatEn: "Format: Atrium DOOH / Parapet LED",
            formatId: "Format: DOOH Atrium / Parapet LED",
        },
        "the-roadside": {
            slug: "the-roadside",
            badge: "THE ROADSIDE",
            imageUrl: "/assets/media/eco-the-roadside.webp",
            href: "/solutions/the-roadside",
            titleEn: "THE ROADSIDE: Roadside LED & Landmark Videotron",
            titleId: "THE ROADSIDE: LED Jalan Protokol & Videotron Ikonik",
            descEn: "High-visibility large format digital OOH positioned on prime commuter arteries and commercial corridors for continuous 24/7 city-wide impact.",
            descId: "Layar digital LED format besar di jalan protokol strategis dan koridor komersial utama dengan jangkauan impresi masif tanpa henti 24/7.",
            roleEn: "Role: Continuous Mass Reach",
            roleId: "Peran: Jangkauan Massal 24/7",
            envEn: "Environment: Prime Commuter Roads",
            envId: "Lingkungan: Jalan Protokol Utama",
            formatEn: "Format: Landmark DOOH / Static",
            formatId: "Format: Billboard & Videotron",
        },
        "the-movement": {
            slug: "the-movement",
            badge: "THE MOVEMENT",
            imageUrl: "/assets/media/eco-the-movement.webp",
            href: "/solutions/the-movement",
            titleEn: "THE MOVEMENT: Mobile LED & Dynamic Fleet",
            titleId: "THE MOVEMENT: Mobile LED & Armada Dinamis",
            descEn: "A roaming digital LED and experiential truck medium designed for dynamic city-wide reach, flexible route scheduling, and high-impact product launches.",
            descId: "Media LED keliling dan armada truk interaktif fleksibel yang menjangkau seluruh penjuru kota secara masif, sangat ideal untuk momentum peluncuran produk baru.",
            roleEn: "Role: Dynamic City Fleet",
            roleId: "Peran: Armada Kota Bergerak",
            envEn: "Environment: Multi-Route Urban",
            envId: "Lingkungan: Rute Urban Tersebar",
            formatEn: "Format: High-Impact Mobile LED",
            formatId: "Format: Layar Digital Bergerak",
        },
        "the-experience": {
            slug: "the-experience",
            badge: "THE EXPERIENCE",
            imageUrl: "/assets/media/eco-the-experience.webp",
            href: "/solutions/the-experience",
            titleEn: "THE EXPERIENCE: Experiential & Brand Activation",
            titleId: "THE EXPERIENCE: Aktivasi & Pengalaman Brand",
            descEn: "Interactive pop-up showcases, mobile stages, and immersive consumer encounters that turn public spaces into memorable hands-on brand hubs.",
            descId: "Showroom pop-up interaktif, panggung mobile, dan aktivasi konsumen langsung yang mengubah ruang publik menjadi pengalaman brand yang berkesan.",
            roleEn: "Role: Direct Consumer Engagement",
            roleId: "Peran: Interaksi Konsumen Langsung",
            envEn: "Environment: Plazas, Events & Malls",
            envId: "Lingkungan: Plaza, Event & Mall",
            formatEn: "Format: Pop-Up & Mobile Stage",
            formatId: "Format: Pop-Up & Panggung Mobile",
        },
        "the-brain": {
            slug: "the-brain",
            badge: "THE BRAIN",
            imageUrl: "/assets/media/eco-the-brain.webp",
            href: "/solutions/the-brain",
            titleEn: "THE BRAIN: Data-Driven OOH & Attribution",
            titleId: "THE BRAIN: Pengukuran & Atribusi OOH Berbasis Data",
            descEn: "Audience intelligence, traffic analytics, and mobile retargeting connecting real-world DOOH exposure with measurable digital campaign attribution.",
            descId: "Analitik audiens, pengukuran impresi lalu lintas, dan retargeting seluler yang menghubungkan paparan DOOH dengan atribusi kampanye terukur.",
            roleEn: "Role: Audience Intelligence & ROI",
            roleId: "Peran: Analitik Audiens & ROI",
            envEn: "Environment: Transit & Urban Corridors",
            envId: "Lingkungan: Koridor Transit & Perkotaan",
            formatEn: "Format: Programmatic & Attribution",
            formatId: "Format: Programmatic & Atribusi",
        },
    } as const;

    let selectedKey: keyof typeof SOLUTION_RESULTS = "the-inside";
    if (format === "activation_full" || objective === "activation" || moment === "event") {
        selectedKey = "the-experience";
    } else if (format === "mobile_exp" || env === "mobile" || moment === "launch") {
        selectedKey = "the-movement";
    } else if (env === "roadside" || objective === "prestige") {
        selectedKey = "the-roadside";
    } else if (env === "transit" || (objective === "reach" && format === "dooh")) {
        selectedKey = "the-brain";
    }

    const result = SOLUTION_RESULTS[selectedKey];

    const currentQ = activeQuestions[step] ?? activeQuestions[0];
    const progressPercent = showResult ? 100 : Math.round(((step + 1) / activeQuestions.length) * 100);

    return (
        <section className="snap-section finder-page-wrapper" id="solution-finder" aria-label="Campaign Solution Finder">
            <div className="finder-inner-container">
                {/* Heading & Deskripsi di luar card quiz (sesuai instruksi user) */}
                <div className="finder-section-header">
                    <h2 className="finder-section-title" style={resolveTypographyStyle(h.titleFontId || "2xl", typographyPresets)}>
                        <span>{t(h.titleEn || "Find Your Best OOH Mix", h.titleId || "Temukan Kombinasi OOH Terbaik Anda")}</span>
                    </h2>
                    <p className="finder-section-desc" style={resolveTypographyStyle(h.descFontId || "lg", typographyPresets)}>
                        <span>
                            {t(
                                h.descEn ||
                                    "Not sure which media fits your campaign? Answer 4 quick questions below to get a tailored OOH recommendation.",
                                h.descId ||
                                    "Belum yakin media mana yang paling cocok? Jawab 4 pertanyaan singkat di bawah ini untuk rekomendasi OOH yang tepat."
                            )}
                        </span>
                    </p>
                </div>

                <div className="home-finder-shell" id="homeFinder">
                    {/* Left Dark Aside */}
                    <aside className="home-finder-aside">
                        <div className="aside-top-content">
                            <div className="mini" style={resolveTypographyStyle(h.eyebrowFontId || "xs", typographyPresets)}>
                                <span>{t(h.eyebrowEn || "HOW IT WORKS", h.eyebrowId || "CARA KERJA")}</span>
                            </div>
                            <h3 className="aside-title" style={resolveTypographyStyle(h.subtitleFontId || "xl", typographyPresets)}>
                                <span>{t(h.subtitleEn || "Answer four campaign questions.", h.subtitleId || "Jawab empat pertanyaan kampanye.")}</span>
                            </h3>
                            <p className="aside-desc">
                                <span>
                                    {t(
                                        "We use your answers to rank the most relevant MING solution roles and suggest an integrated alternative when useful.",
                                        "Kami menggunakan jawaban Anda untuk memetakan solusi MING yang paling relevan dan menyarankan alternatif media mix yang terintegrasi."
                                    )}
                                </span>
                            </p>

                            <div className="home-finder-steps">
                                {activeQuestions.map((qItem, idx) => {
                                    const stepLabel = locale === "id" ? (qItem.titleId || qItem.titleEn) : (qItem.titleEn || qItem.titleId);
                                    const isActive = idx === step && !showResult;
                                    const isDone = idx < step || showResult;
                                    return (
                                        <div
                                            key={qItem.id ?? idx}
                                            className={`home-finder-step ${isActive ? "active" : ""} ${isDone ? "completed" : ""}`}
                                            onClick={() => {
                                                if (idx <= step) {
                                                    setStep(idx);
                                                    setShowResult(false);
                                                }
                                            }}
                                            style={{ cursor: idx <= step ? "pointer" : "default" }}
                                        >
                                            <i>{idx + 1}</i>
                                            <span>{stepLabel}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="aside-footer">
                            <span>{t("Instant AI-Guided Recommendation", "Rekomendasi Terpandu Instan")}</span>
                        </div>
                    </aside>

                    {/* Right Main Box */}
                    <div className="home-finder-main">
                        <div className="finder-top-bar">
                            <div className="finder-progress-track">
                                <div className="finder-progress-fill" style={{ width: `${progressPercent}%` }}></div>
                            </div>
                        </div>

                        {!showResult ? (
                            <>
                                <div className="home-finder-q active">
                                    <div className="q-tag">QUESTION 0{step + 1}</div>
                                    <h3 className="q-title">
                                        <span>{locale === "id" ? currentQ.titleId : currentQ.titleEn}</span>
                                    </h3>
                                    <div className="q-sub">
                                        <span>{locale === "id" ? currentQ.subId : currentQ.subEn}</span>
                                    </div>

                                    <div className="home-finder-options">
                                        {currentQ.options.map((opt) => {
                                            const isSelected = answers[step] === opt.val;
                                            return (
                                                <div
                                                    key={opt.val}
                                                    className={`home-finder-option ${isSelected ? "selected" : ""}`}
                                                    onClick={() => handleSelectOption(opt.val)}
                                                    style={{ cursor: "pointer" }}
                                                >
                                                    <strong>{locale === "id" ? opt.labelId : opt.labelEn}</strong>
                                                    <span>{locale === "id" ? opt.subId : opt.subEn}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="home-finder-controls">
                                    <div className="finder-contact-wrap">
                                        <input
                                            ref={contactInputRef}
                                            type="text"
                                            required
                                            aria-required="true"
                                            aria-invalid={contactError}
                                            className={`finder-contact-input ${
                                                contactError ? "is-invalid" : contact.trim() ? "is-valid" : ""
                                            }`}
                                            placeholder={t("Phone / WhatsApp or Email *", "No. HP / WhatsApp atau Email *")}
                                            value={contact}
                                            onChange={(e) => {
                                                setContact(e.target.value);
                                                if (contactError && e.target.value.trim()) {
                                                    setContactError(false);
                                                }
                                            }}
                                        />
                                        <p
                                            className={`finder-contact-hint ${contactError ? "is-error" : ""}`}
                                            role={contactError ? "alert" : undefined}
                                        >
                                            <span className="finder-asterisk">*</span>{" "}
                                            {t(
                                                "Please fill in your email / phone number first",
                                                "Harap isi email / no. HP terlebih dahulu"
                                            )}
                                        </p>
                                    </div>
                                    <div className="finder-nav-actions">
                                        {step > 0 && (
                                            <button type="button" className="btn-finder-back" onClick={handleBack}>
                                                ← {t("Back", "Kembali")}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="btn-finder-next"
                                            onClick={handleNext}
                                            disabled={!answers[step]}
                                        >
                                            {step === activeQuestions.length - 1
                                                ? t("See Recommendation →", "Lihat Rekomendasi →")
                                                : t("Next →", "Lanjut →")}
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="home-finder-result active">
                                <div className="result-layout">
                                    <div className="result-content-col">
                                        <div className="result-kicker">
                                            <span>{t("RECOMMENDED SOLUTION", "SOLUSI DIREKOMENDASIKAN")}</span>
                                        </div>
                                        <h3 className="result-title">{locale === "id" ? result.titleId : result.titleEn}</h3>
                                        <p className="result-desc">{locale === "id" ? result.descId : result.descEn}</p>
                                        <div className="result-meta-grid">
                                            <span className="result-meta-pill">{locale === "id" ? result.roleId : result.roleEn}</span>
                                            <span className="result-meta-pill">{locale === "id" ? result.envId : result.envEn}</span>
                                            <span className="result-meta-pill">{locale === "id" ? result.formatId : result.formatEn}</span>
                                        </div>
                                        <div className="result-actions">
                                            <a className="finder-result-btn" href={localizePath(result.href)}>
                                                <span>{t("Explore This Solution →", "Lihat Solusi Ini →")}</span>
                                            </a>
                                            <button type="button" className="finder-recalculate-btn" onClick={handleRestart}>
                                                <span>← {t("Change Answers", "Ubah Pilihan")}</span>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="result-media-col">
                                        <div className="result-media-card">
                                            <img
                                                src={result.imageUrl}
                                                alt={locale === "id" ? result.titleId : result.titleEn}
                                                className="result-media-img"
                                            />
                                            <span className="result-media-badge">{result.badge}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

