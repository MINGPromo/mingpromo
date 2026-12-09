/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.addColumns("AboutPageConfig", {
    careerEyebrowEn: { type: "text", notNull: true, default: "CAREER AT MING" },
    careerEyebrowId: { type: "text", notNull: true, default: "KARIR DI MING" },
    careerTitleLine1En: { type: "text", notNull: true, default: "Build Your Career with" },
    careerTitleLine1Id: { type: "text", notNull: true, default: "Bangun Karirmu Bersama" },
    careerTitleEmphasisEn: { type: "text", notNull: true, default: "MING Promotion." },
    careerTitleEmphasisId: { type: "text", notNull: true, default: "MING Promotion." },
    careerDescriptionEn: {
      type: "text",
      notNull: true,
      default:
        "Be part of a team that turns ideas into impactful advertising experiences across Indonesia. Grow, collaborate and create real impact together with us.",
    },
    careerDescriptionId: {
      type: "text",
      notNull: true,
      default:
        "Jadilah bagian dari tim yang mengubah ide menjadi pengalaman periklanan berdampak di seluruh Indonesia. Tumbuh, berkolaborasi, dan ciptakan dampak nyata bersama kami.",
    },
    careerImage: { type: "text", notNull: true, default: "/assets/media/about-career-banner.webp" },
    careerOpeningsTitleEn: { type: "text", notNull: true, default: "Current Openings" },
    careerOpeningsTitleId: { type: "text", notNull: true, default: "Lowongan Tersedia" },
  });

  pgm.createTable("AboutJobOpening", {
    id: { type: "text", primaryKey: true },
    titleEn: { type: "text", notNull: true },
    titleId: { type: "text", notNull: true },
    departmentEn: { type: "text", notNull: true },
    departmentId: { type: "text", notNull: true },
    cardStyle: { type: "text", notNull: true, default: "image" },
    coverImage: { type: "text", notNull: true, default: "/assets/media/eco-the-roadside.webp" },
    descriptionEn: { type: "text", notNull: true },
    descriptionId: { type: "text", notNull: true },
    highlightsEn: { type: "text", notNull: true, default: "" },
    highlightsId: { type: "text", notNull: true, default: "" },
    location: { type: "text", notNull: true, default: "Jakarta" },
    employmentType: { type: "text", notNull: true, default: "Full-time" },
    experience: { type: "text", notNull: true, default: "1-3 years" },
    applyHref: { type: "text", notNull: true, default: "/contact" },
    isActive: { type: "boolean", notNull: true, default: true },
    order: { type: "integer", notNull: true, default: 0 },
    createdAt: { type: "timestamp(3)", notNull: true, default: pgm.func("CURRENT_TIMESTAMP") },
    updatedAt: { type: "timestamp(3)", notNull: true, default: pgm.func("CURRENT_TIMESTAMP") },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropTable("AboutJobOpening", { ifExists: true });
  pgm.dropColumns("AboutPageConfig", [
    "careerEyebrowEn",
    "careerEyebrowId",
    "careerTitleLine1En",
    "careerTitleLine1Id",
    "careerTitleEmphasisEn",
    "careerTitleEmphasisId",
    "careerDescriptionEn",
    "careerDescriptionId",
    "careerImage",
    "careerOpeningsTitleEn",
    "careerOpeningsTitleId",
  ]);
};
