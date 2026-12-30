import bcrypt from "bcryptjs";
import pool from "../config/db.js";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

try {
  if (!email || !password || password.length < 8) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env");
  }
  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, status)
     VALUES ('System Admin', $1, $2, 'system_admin', 'active')
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email, role`,
    [email, hash],
  );
  console.log(result.rowCount ? "Admin created:" : "That email already exists, nothing changed.", result.rows[0] ?? "");
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}