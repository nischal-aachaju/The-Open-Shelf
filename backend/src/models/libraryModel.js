import pool from "../config/db.js";

export async function createLibrariesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS libraries (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL
    )
  `);

  // Our columns are added one by one, so a teammate's table is not broken
  await pool.query(`
    ALTER TABLE libraries
      ADD COLUMN IF NOT EXISTS address_line VARCHAR(255),
      ADD COLUMN IF NOT EXISTS area VARCHAR(100),
      ADD COLUMN IF NOT EXISTS city VARCHAR(100),
      ADD COLUMN IF NOT EXISTS district VARCHAR(100),
      ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION
  `);

  // Sample libraries, added only when the table is empty
  const count = await pool.query("SELECT COUNT(*) FROM libraries");
  if (Number(count.rows[0].count) === 0) {
    await pool.query(`
      INSERT INTO libraries (name, address_line, area, city, district, latitude, longitude) VALUES
      ('Patan Central Community Library', 'Mangal Bazar', 'Patan', 'Lalitpur', 'Lalitpur', 27.6728, 85.3253),
      ('Kathmandu Reading Room', 'Thamel Marg', 'Thamel', 'Kathmandu', 'Kathmandu', 27.7154, 85.3123),
      ('Bhaktapur Public Library', 'Durbar Square Road', 'Durbar Square', 'Bhaktapur', 'Bhaktapur', 27.6722, 85.4298)
    `);
  }
}

export async function findLocationById(id) {
  const result = await pool.query(
    `SELECT id, name, address_line, area, city, district, latitude, longitude
     FROM libraries WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}