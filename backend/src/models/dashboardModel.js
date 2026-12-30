import pool from "../config/db.js";

export async function createDashboardTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS dashboard_requests (
      id SERIAL PRIMARY KEY,
      patron_id INTEGER REFERENCES users(id),
      book_id INTEGER REFERENCES books(id),
      request_type VARCHAR(20) NOT NULL CHECK (request_type IN ('borrow', 'reservation')),
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'collected')),
      requested_at TIMESTAMP NOT NULL DEFAULT NOW(),
      approved_at TIMESTAMP,
      checked_out_at TIMESTAMP,
      collected_at TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS branch_configurations (
      id SERIAL PRIMARY KEY,
      branch_id INTEGER NOT NULL REFERENCES libraries(id) ON DELETE CASCADE,
      opening_time TIME NOT NULL DEFAULT '09:00',
      closing_time TIME NOT NULL DEFAULT '17:00',
      operating_days TEXT NOT NULL DEFAULT 'Monday,Tuesday,Wednesday,Thursday,Friday',
      in_library_reading BOOLEAN NOT NULL DEFAULT true,
      home_borrowing BOOLEAN NOT NULL DEFAULT true,
      inter_branch_transit BOOLEAN NOT NULL DEFAULT true,
      hold_pickup_grace_period INTEGER NOT NULL DEFAULT 3,
      UNIQUE (branch_id)
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      action VARCHAR(100) NOT NULL,
      administrator VARCHAR(255),
      details TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}
