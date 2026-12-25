import pool from "../config/db.js";

export async function createBooksTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255) NOT NULL,
      genre VARCHAR(100) NOT NULL
    )
  `);

  // Add sample books only when the table is empty
  const count = await pool.query("SELECT COUNT(*) FROM books");
  if (Number(count.rows[0].count) === 0) {
    await pool.query(`
      INSERT INTO books (title, author, genre) VALUES
      ('The City and Its Rivers', 'Siddhartha Vaidya', 'Fiction'),
      ('Hills of Memory', 'Sunita Rai', 'Poetry'),
      ('A Short History of Kathmandu', 'Prem Shrestha', 'History')
    `);
  }
}

export async function findAuthorGenreById(id) {
  const result = await pool.query(
    "SELECT id, title, author, genre FROM books WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
}