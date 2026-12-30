import pool from "../config/db.js";

export async function createInventoryTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS library_book_inventory (
      id SERIAL PRIMARY KEY,
      library_id INTEGER NOT NULL REFERENCES libraries(id),
      book_id INTEGER NOT NULL REFERENCES books(id),
      total_copies INTEGER NOT NULL DEFAULT 0,
      available_copies INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT library_book_inventory_total_copies_nonnegative
        CHECK (total_copies >= 0),
      CONSTRAINT library_book_inventory_available_copies_nonnegative
        CHECK (available_copies >= 0),
      CONSTRAINT library_book_inventory_available_not_above_total
        CHECK (available_copies <= total_copies),
      CONSTRAINT library_book_inventory_library_book_unique
        UNIQUE (library_id, book_id)
    )
  `);
}
