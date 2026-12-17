/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.addColumns(
    "SolutionProductCaseStudy",
    {
      content: { type: "text", notNull: true, default: "" },
      authorId: {
        type: "text",
        notNull: false,
        references: '"User"(id)',
        onDelete: "SET NULL",
      },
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
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropColumns("SolutionProductCaseStudy", ["content", "authorId", "createdAt", "updatedAt"], {
    ifExists: true,
  });
};
