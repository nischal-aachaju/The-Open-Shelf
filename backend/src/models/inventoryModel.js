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

export async function getInventoryReportByUserId(userId) {
  const libraryResult = await pool.query(
    "SELECT id, name FROM libraries WHERE user_id = $1",
    [userId]
  );
  const library = libraryResult.rows[0];

  if (!library) {
    return null;
  }

  const inventoryResult = await pool.query(
    `SELECT b.id AS book_id, b.title, b.author, b.genre,
            i.total_copies, i.available_copies,
            i.total_copies - i.available_copies AS unavailable_copies,
            i.updated_at
     FROM library_book_inventory i
     JOIN books b ON b.id = i.book_id
     WHERE i.library_id = $1
     ORDER BY b.title, b.id`,
    [library.id]
  );
  const items = inventoryResult.rows.map((item) => ({
    ...item,
    total_copies: Number(item.total_copies),
    available_copies: Number(item.available_copies),
    unavailable_copies: Number(item.unavailable_copies),
  }));

  const summary = items.reduce(
    (totals, item) => ({
      total_titles: totals.total_titles + 1,
      total_copies: totals.total_copies + item.total_copies,
      available_copies: totals.available_copies + item.available_copies,
      unavailable_copies: totals.unavailable_copies + item.unavailable_copies,
    }),
    {
      total_titles: 0,
      total_copies: 0,
      available_copies: 0,
      unavailable_copies: 0,
    }
  );

  return {
    library: { id: library.id, name: library.name },
    summary,
    items,
  };
}
