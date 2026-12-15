/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
exports.shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.up = (pgm) => {
  pgm.addColumns(
    "Post",
    {
      solutionProductId: {
        type: "text",
        notNull: false,
        references: '"SolutionProduct"(id)',
        onDelete: "SET NULL",
      },
    },
    { ifNotExists: true }
  );
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
exports.down = (pgm) => {
  pgm.dropColumns("Post", ["solutionProductId"], { ifExists: true });
};
