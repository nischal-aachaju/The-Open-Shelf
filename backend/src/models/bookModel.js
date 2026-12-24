import pool from "../config/db.js";

export async function createBooksTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255) NOT NULL
    )
  `);

  // One row per genre. Each genre has its own unique id.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS genres (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE
    )
  `);

  // Links books to genres, so a book can have one or many genres
  await pool.query(`
    CREATE TABLE IF NOT EXISTS book_genres (
      book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT,
      PRIMARY KEY (book_id, genre_id)
    )
  `);

  // Default genre list
  await pool.query(`
    INSERT INTO genres (name) VALUES
      ('Fiction'), ('Non-fiction'), ('Poetry'), ('History'), ('Science'),
      ('Biography'), ('Fantasy'), ('Mystery'), ('Romance'), ('Children')
    ON CONFLICT (name) DO NOTHING
  `);

  // Migration: move the old text "genre" column into the new tables
  const oldColumn = await pool.query(`
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'books' AND column_name = 'genre'
  `);
  if (oldColumn.rowCount > 0) {
    await pool.query(`
      INSERT INTO genres (name)
      SELECT DISTINCT TRIM(genre) FROM books
      WHERE genre IS NOT NULL AND TRIM(genre) <> ''
      ON CONFLICT (name) DO NOTHING
    `);
    await pool.query(`
      INSERT INTO book_genres (book_id, genre_id)
      SELECT b.id, g.id FROM books b
      JOIN genres g ON g.name = TRIM(b.genre)
      ON CONFLICT DO NOTHING
    `);
    await pool.query(`ALTER TABLE books DROP COLUMN genre`);
  }

  // Add sample books only when the table is empty
  const count = await pool.query("SELECT COUNT(*) FROM books");
  if (Number(count.rows[0].count) === 0) {
    await pool.query(`
      INSERT INTO books (title, author) VALUES
      ('The City and Its Rivers', 'Siddhartha Vaidya'),
      ('Hills of Memory', 'Sunita Rai'),
      ('A Short History of Kathmandu', 'Prem Shrestha')
    `);
    await pool.query(`
      INSERT INTO book_genres (book_id, genre_id)
      SELECT b.id, g.id
      FROM (VALUES
        ('The City and Its Rivers', 'Fiction'),
        ('The City and Its Rivers', 'Mystery'),
        ('Hills of Memory', 'Poetry'),
        ('A Short History of Kathmandu', 'History')
      ) AS v(title, genre)
      JOIN books b ON b.title = v.title
      JOIN genres g ON g.name = v.genre
      ON CONFLICT DO NOTHING
    `);
  }
}

export async function findAuthorGenreById(id) {
  const result = await pool.query(
    `SELECT b.id, b.title, b.author,
            COALESCE(
              json_agg(json_build_object('id', g.id, 'name', g.name) ORDER BY g.name)
                FILTER (WHERE g.id IS NOT NULL),
              '[]'::json
            ) AS genres
     FROM books b
     LEFT JOIN book_genres bg ON bg.book_id = b.id
     LEFT JOIN genres g ON g.id = bg.genre_id
     WHERE b.id = $1
     GROUP BY b.id`,
    [id]
  );
  return result.rows[0] || null;
}

export async function listGenres() {
  const result = await pool.query("SELECT id, name FROM genres ORDER BY name");
  return result.rows;
}