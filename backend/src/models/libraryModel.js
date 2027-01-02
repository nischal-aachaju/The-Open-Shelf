import pool from "../config/db.js";
import { createUser } from "./userModel.js";

export async function createLibrariesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS libraries (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      registration_number VARCHAR(100) UNIQUE,
      user_id INTEGER UNIQUE REFERENCES users(id),
      address VARCHAR(255),
      contact_person VARCHAR(255),
      phone VARCHAR(30)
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
      ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS registration_number VARCHAR(100),
      ADD COLUMN IF NOT EXISTS user_id INTEGER UNIQUE REFERENCES users(id),
      ADD COLUMN IF NOT EXISTS address VARCHAR(255),
      ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255),
      ADD COLUMN IF NOT EXISTS phone VARCHAR(30)
  `);

  // Borrowing and delivery availability
  await pool.query(`
    ALTER TABLE libraries
      ADD COLUMN IF NOT EXISTS supports_borrowing BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS supports_delivery BOOLEAN NOT NULL DEFAULT FALSE
  `);

  // Older schemas made these columns NOT NULL, which blocks inserting sample libraries
  await pool.query(`
    ALTER TABLE libraries
      ALTER COLUMN registration_number DROP NOT NULL,
      ALTER COLUMN address DROP NOT NULL,
      ALTER COLUMN contact_person DROP NOT NULL,
      ALTER COLUMN phone DROP NOT NULL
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

export async function findByRegistrationNumber(registrationNumber) {
  const result = await pool.query(
    "SELECT id FROM libraries WHERE registration_number = $1",
    [registrationNumber]
  );
  return result.rows[0] || null;
}

export async function createLibraryWithOwner({ email, passwordHash, library }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role, status)
       VALUES ($1, $2, $3, 'library_admin', 'pending')
       RETURNING id, name, email, role, status, created_at`,
      [library.contactPerson, email, passwordHash]
    );
    const user = userResult.rows[0];
    const libraryResult = await client.query(
      `INSERT INTO libraries (name, registration_number, user_id, address, address_line, contact_person, phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, registration_number, user_id, address, contact_person, phone`,
      [library.name, library.registrationNumber, user.id, library.address, library.address, library.contactPerson, library.phone]
    );
    await client.query("COMMIT");
    return { user, library: libraryResult.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function listLibraries(status) {
  const result = await pool.query(
    `SELECT l.id, l.name, l.registration_number, l.address, l.contact_person, l.phone,
            u.email, u.status, l.user_id
     FROM libraries l JOIN users u ON u.id = l.user_id
     WHERE ($1::text IS NULL OR u.status = $1)
     ORDER BY l.id`,
    [status ?? null]
  );
  return result.rows;
}

export async function findLibraryById(id) {
  const result = await pool.query(
    "SELECT id, user_id FROM libraries WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
}

export async function setOwnerStatus(id, currentStatus, newStatus) {
  const result = await pool.query(
    `UPDATE users SET status = $3
     WHERE id = (SELECT user_id FROM libraries WHERE id = $1) AND status = $2
     RETURNING id, status`,
    [id, currentStatus, newStatus]
  );
  return result.rows[0] || null;
}

export async function findLocationById(id) {
  const result = await pool.query(
    `SELECT id, name, address_line, area, city, district, latitude, longitude
     FROM libraries WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function findServicesById(id) {
  const result = await pool.query(
    `SELECT id, name, supports_borrowing, supports_delivery
     FROM libraries WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}