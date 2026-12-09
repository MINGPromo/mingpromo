/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.createTable("AboutPageConfig", {
    id: { type: "text", primaryKey: true, default: "default" },
    heroTitleLine1En: { type: "text", notNull: true, default: "Beyond Spaces." },
    heroTitleLine1Id: { type: "text", notNull: true, default: "Melampaui Ruang." },
    heroTitleEmphasisEn: { type: "text", notNull: true, default: "Beyond Visibility." },
    heroTitleEmphasisId: { type: "text", notNull: true, default: "Melampaui Visibilitas." },
    heroSubtitleEn: { type: "text", notNull: true },
    heroSubtitleId: { type: "text", notNull: true },
    heroImage: { type: "text", notNull: true, default: "/assets/media/eco-the-roadside.webp" },
    heroPrimaryCtaLabelEn: { type: "text", notNull: true, default: "Explore Our Story" },
    heroPrimaryCtaLabelId: { type: "text", notNull: true, default: "Jelajahi Cerita Kami" },
    heroPrimaryCtaHref: { type: "text", notNull: true, default: "#who-we-are" },
    heroSecondaryCtaLabelEn: { type: "text", notNull: true, default: "Discover Our Solutions" },
    heroSecondaryCtaLabelId: { type: "text", notNull: true, default: "Temukan Solusi Kami" },
    heroSecondaryCtaHref: { type: "text", notNull: true, default: "/our-solution" },
    whoEyebrowEn: { type: "text", notNull: true, default: "Who We Are" },
    whoEyebrowId: { type: "text", notNull: true, default: "Tentang Kami" },
    whoTitleLine1En: { type: "text", notNull: true, default: "A Growing" },
    whoTitleLine1Id: { type: "text", notNull: true, default: "Kehadiran yang" },
    whoTitleEmphasisEn: { type: "text", notNull: true, default: "Presence Across" },
    whoTitleEmphasisId: { type: "text", notNull: true, default: "Terus Tumbuh di" },
    whoTitleLine2En: { type: "text", notNull: true, default: "Indonesia." },
    whoTitleLine2Id: { type: "text", notNull: true, default: "Indonesia." },
    whoBodyEn: { type: "text", notNull: true },
    whoBodyId: { type: "text", notNull: true },
    whoImage: { type: "text", notNull: true, default: "/assets/media/about-who-we-are.webp" },
    journeyEyebrowEn: { type: "text", notNull: true, default: "THE JOURNEY" },
    journeyEyebrowId: { type: "text", notNull: true, default: "PERJALANAN KAMI" },
    journeyTitleLine1En: { type: "text", notNull: true, default: "Key Milestones That Moved Us" },
    journeyTitleLine1Id: { type: "text", notNull: true, default: "Pencapaian Utama yang Menggerakkan Kami" },
    journeyTitleEmphasisEn: { type: "text", notNull: true, default: "Forward." },
    journeyTitleEmphasisId: { type: "text", notNull: true, default: "Maju." },
    journeyDescriptionEn: { type: "text", notNull: true },
    journeyDescriptionId: { type: "text", notNull: true },
    seoTitleEn: { type: "text", notNull: true, default: "About Us | MING Promotion" },
    seoTitleId: { type: "text", notNull: true, default: "Tentang Kami | MING Promotion" },
    seoDescriptionEn: { type: "text", notNull: true },
    seoDescriptionId: { type: "text", notNull: true },
    updatedAt: { type: "timestamp(3)", notNull: true, default: pgm.func("CURRENT_TIMESTAMP") },
  });

  pgm.createTable("AboutMilestone", {
    id: { type: "text", primaryKey: true },
    year: { type: "text", notNull: true },
    imageUrl: { type: "text", notNull: true },
    descriptionEn: { type: "text", notNull: true },
    descriptionId: { type: "text", notNull: true },
    isLatest: { type: "boolean", notNull: true, default: false },
    order: { type: "integer", notNull: true, default: 0 },
    createdAt: { type: "timestamp(3)", notNull: true, default: pgm.func("CURRENT_TIMESTAMP") },
    updatedAt: { type: "timestamp(3)", notNull: true, default: pgm.func("CURRENT_TIMESTAMP") },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropTable("AboutMilestone", { ifExists: true });
  pgm.dropTable("AboutPageConfig", { ifExists: true });
};
