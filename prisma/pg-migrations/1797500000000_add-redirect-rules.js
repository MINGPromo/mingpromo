/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.createTable(
    "RedirectRule",
    {
      id: { type: "text", primaryKey: true },
      sourcePath: { type: "text", notNull: true, unique: true },
      destinationPath: { type: "text", notNull: true },
      statusCode: { type: "integer", notNull: true, default: 301 },
      isActive: { type: "boolean", notNull: true, default: true },
      note: { type: "text", notNull: true, default: "" },
      createdAt: {
        type: "timestamp(3)",
        notNull: true,
        default: pgm.func("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: "timestamp(3)",
        notNull: true,
        default: pgm.func("CURRENT_TIMESTAMP"),
      },
    },
    { ifNotExists: true }
  );

  pgm.createIndex("RedirectRule", ["isActive"], { ifNotExists: true });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropTable("RedirectRule", { ifExists: true });
};
