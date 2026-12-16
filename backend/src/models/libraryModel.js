import pool from "../config/db.js";

export async function createLibrariesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS libraries (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      registration_number VARCHAR(100) UNIQUE NOT NULL,
      address TEXT NOT NULL,
      contact_person VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findByRegistrationNumber(registrationNumber) {
  const result = await pool.query(
    "SELECT id FROM libraries WHERE registration_number = $1",
    [registrationNumber],
  );
  return result.rows[0];
}

export async function createLibraryWithOwner({ email, passwordHash, library }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash, role, status)
       VALUES ($1, $2, $3, 'library_admin', 'pending')
       RETURNING id, name, email, role, status, created_at`,
      [library.contactPerson, email, passwordHash],
    );
    const user = userResult.rows[0];
    const libraryResult = await client.query(
      `INSERT INTO libraries (owner_id, name, registration_number, address, contact_person, phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [user.id, library.name, library.registrationNumber, library.address,
       library.contactPerson, library.phone],
    );
    await client.query("COMMIT");
    return { user, library: libraryResult.rows[0] };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
export async function listLibraries(status) {
  const result = await pool.query(
    `SELECT l.id, l.name, l.registration_number, l.address, l.contact_person,
            l.phone, l.created_at, u.id AS owner_id, u.email, u.status
     FROM libraries l
     JOIN users u ON u.id = l.owner_id
     WHERE ($1::text IS NULL OR u.status = $1)
     ORDER BY l.created_at DESC`,
    [status ?? null],
  );
  return result.rows;
}

export async function findLibraryById(id) {
  const result = await pool.query("SELECT id FROM libraries WHERE id = $1", [id]);
  return result.rows[0];
}


export async function setOwnerStatus(libraryId, fromStatus, toStatus) {
  const result = await pool.query(
    `UPDATE users SET status = $3
     WHERE id = (SELECT owner_id FROM libraries WHERE id = $1) AND status = $2
     RETURNING id, status`,
    [libraryId, fromStatus, toStatus],
  );
  return result.rows[0];
}