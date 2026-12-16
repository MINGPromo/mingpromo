/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.createTable(
    "AnalyticsEvent",
    {
      id: { type: "text", primaryKey: true },
      eventType: { type: "text", notNull: true },
      path: { type: "text", notNull: true },
      entitySlug: { type: "text", notNull: false },
      referrer: { type: "text", notNull: false },
      source: { type: "text", notNull: true, default: "direct" },
      utmSource: { type: "text", notNull: false },
      utmMedium: { type: "text", notNull: false },
      utmCampaign: { type: "text", notNull: false },
      deviceType: { type: "text", notNull: true, default: "desktop" },
      browser: { type: "text", notNull: false },
      locale: { type: "text", notNull: true, default: "en" },
      sessionId: { type: "text", notNull: true },
      metadata: { type: "text", notNull: false },
      createdAt: {
        type: "timestamp(3)",
        notNull: true,
        default: pgm.func("CURRENT_TIMESTAMP"),
      },
    },
    { ifNotExists: true }
  );

  pgm.createIndex("AnalyticsEvent", ["createdAt"], {
    name: "AnalyticsEvent_createdAt_idx",
    ifNotExists: true,
  });
  pgm.createIndex("AnalyticsEvent", ["eventType", "createdAt"], {
    name: "AnalyticsEvent_eventType_createdAt_idx",
    ifNotExists: true,
  });
  pgm.createIndex("AnalyticsEvent", ["path", "createdAt"], {
    name: "AnalyticsEvent_path_createdAt_idx",
    ifNotExists: true,
  });
  pgm.createIndex("AnalyticsEvent", ["sessionId", "createdAt"], {
    name: "AnalyticsEvent_sessionId_createdAt_idx",
    ifNotExists: true,
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropTable("AnalyticsEvent", { ifExists: true });
};
