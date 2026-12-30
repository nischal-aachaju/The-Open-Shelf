import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

const adminName = (req) => req.user?.name || req.userEmail || `admin:${req.userId}`;

async function audit(req, action, details) {
  await pool.query(
    "INSERT INTO audit_logs (action, administrator, details) VALUES ($1, $2, $3)",
    [action, adminName(req), details || null]
  );
}

export async function getStats(req, res) {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM books) AS physical_holdings,
      (SELECT COUNT(*) FROM dashboard_requests WHERE request_type = 'reservation' AND status = 'approved') AS holds_ready,
      (SELECT COUNT(*) FROM dashboard_requests WHERE request_type = 'borrow' AND status = 'pending') AS new_borrow_requests,
      (SELECT COUNT(*) FROM dashboard_requests WHERE checked_out_at::date = CURRENT_DATE) AS checked_out_today
  `);
  res.json({
    physicalHoldings: Number(result.rows[0].physical_holdings),
    holdsReady: Number(result.rows[0].holds_ready),
    newBorrowRequests: Number(result.rows[0].new_borrow_requests),
    checkedOutToday: Number(result.rows[0].checked_out_today)
  });
}

export async function getRequests(req, res) {
  const search = (req.query.search || "").trim();
  const status = req.query.status || "";
  const type = req.query.type || "";
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const offset = (page - 1) * limit;

  const values = [search ? `%${search}%` : null, status || null, type || null];
  const where = `
    WHERE ($1::text IS NULL OR u.name ILIKE $1 OR b.title ILIKE $1)
      AND ($2::text IS NULL OR dr.status = $2)
      AND ($3::text IS NULL OR dr.request_type = $3)
  `;
  const base = `
    FROM dashboard_requests dr
    LEFT JOIN users u ON u.id = dr.patron_id
    LEFT JOIN books b ON b.id = dr.book_id
    ${where}
  `;
  const [countResult, rowsResult] = await Promise.all([
    pool.query(`SELECT COUNT(*) ${base}`, values),
    pool.query(`
      SELECT dr.id, u.name AS patron_name, b.title AS book_title, b.id AS book_identifier,
             dr.request_type, dr.requested_at, dr.status
      ${base}
      ORDER BY dr.requested_at DESC
      LIMIT $4 OFFSET $5
    `, [...values, limit, offset])
  ]);
  const total = Number(countResult.rows[0].count);
  res.json({ requests: rowsResult.rows, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
}

async function updateRequest(req, res, nextStatus) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new AppError("Invalid request id", 400);
  const requestResult = await pool.query("SELECT * FROM dashboard_requests WHERE id = $1", [id]);
  const request = requestResult.rows[0];
  if (!request) throw new AppError("Request not found", 404);
  if (request.status !== "pending" && !(nextStatus === "collected" && request.status === "approved")) {
    throw new AppError("Request cannot be changed from its current status", 409);
  }

  let result;
  if (nextStatus === "approved") {
    result = await pool.query(
      `UPDATE dashboard_requests SET status='approved', approved_at=NOW(),
       checked_out_at=CASE WHEN request_type='borrow' THEN NOW() ELSE checked_out_at END
       WHERE id=$1 AND status='pending' RETURNING *`, [id]
    );
  } else if (nextStatus === "collected") {
    if (request.request_type !== "reservation") throw new AppError("Only reservations can be collected", 400);
    result = await pool.query(
      "UPDATE dashboard_requests SET status='collected', collected_at=NOW(), checked_out_at=NOW() WHERE id=$1 AND status='approved' RETURNING *",
      [id]
    );
  } else {
    result = await pool.query(
      "UPDATE dashboard_requests SET status=$2 WHERE id=$1 AND status='pending' RETURNING *",
      [id, nextStatus]
    );
  }
  if (!result.rows[0]) throw new AppError("Request could not be updated", 409);
  await audit(req, `request_${nextStatus}`, `Request ${id}`);
  res.json({ request: result.rows[0] });
}

export const approveRequest = (req, res) => updateRequest(req, res, "approved");
export const rejectRequest = (req, res) => updateRequest(req, res, "rejected");
export const collectRequest = (req, res) => updateRequest(req, res, "collected");

export async function getBranchConfiguration(req, res) {
  const branchId = Number(req.params.branchId || req.query.branchId);
  if (!Number.isInteger(branchId) || branchId < 1) throw new AppError("Invalid branch id", 400);
  const result = await pool.query(
    "SELECT * FROM branch_configurations WHERE branch_id=$1",
    [branchId]
  );
  if (!result.rows[0]) {
    const defaults = await pool.query(
      `INSERT INTO branch_configurations (branch_id) VALUES ($1)
       ON CONFLICT (branch_id) DO NOTHING
       RETURNING *`,
      [branchId]
    );
    if (defaults.rows[0]) return res.json({ configuration: defaults.rows[0] });
  }
  res.json({ configuration: result.rows[0] });
}

export async function updateBranchConfiguration(req, res) {
  const branchId = Number(req.params.branchId);
  const { openingTime, closingTime, operatingDays, inLibraryReading, homeBorrowing, interBranchTransit, holdPickupGracePeriod } = req.body;
  if (!Number.isInteger(branchId) || branchId < 1) throw new AppError("Invalid branch id", 400);
  if (!openingTime || !closingTime || openingTime >= closingTime) throw new AppError("Opening time must be before closing time", 400);
  if (!Array.isArray(operatingDays) || operatingDays.length === 0) throw new AppError("At least one operating day is required", 400);
  const grace = Number(holdPickupGracePeriod);
  if (!Number.isInteger(grace) || grace < 1 || grace > 30) throw new AppError("Grace period must be between 1 and 30 days", 400);
  const result = await pool.query(
    `INSERT INTO branch_configurations
      (branch_id, opening_time, closing_time, operating_days, in_library_reading, home_borrowing, inter_branch_transit, hold_pickup_grace_period)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     ON CONFLICT (branch_id) DO UPDATE SET
      opening_time=EXCLUDED.opening_time, closing_time=EXCLUDED.closing_time,
      operating_days=EXCLUDED.operating_days, in_library_reading=EXCLUDED.in_library_reading,
      home_borrowing=EXCLUDED.home_borrowing, inter_branch_transit=EXCLUDED.inter_branch_transit,
      hold_pickup_grace_period=EXCLUDED.hold_pickup_grace_period
     RETURNING *`,
    [branchId, openingTime, closingTime, operatingDays.join(","), Boolean(inLibraryReading), Boolean(homeBorrowing), Boolean(interBranchTransit), grace]
  );
  await audit(req, "branch_configuration_updated", `Branch ${branchId}`);
  res.json({ configuration: result.rows[0] });
}

export async function locateStaff(req, res) {
  const code = (req.params.code || "").trim();
  if (!code) throw new AppError("Staff ID is required", 400);
  const result = await pool.query(
    `SELECT id, name, email, role FROM users
     WHERE (CAST(id AS TEXT)=$1 OR email=$1) AND role IN ('library_admin','system_admin')
     LIMIT 1`,
    [code]
  );
  if (!result.rows[0]) return res.status(404).json({ message: "Staff member not found" });
  res.json({ staff: result.rows[0] });
}

export async function getAudit(req, res) {
  const result = await pool.query("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 500");
  res.json({ records: result.rows });
}

export async function exportAudit(req, res) {
  const result = await pool.query("SELECT * FROM audit_logs ORDER BY created_at DESC");
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [
    ["ID", "Action", "Administrator", "Details", "Date"].map(escape).join(","),
    ...result.rows.map((row) => [row.id, row.action, row.administrator, row.details, row.created_at].map(escape).join(","))
  ].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="audit.csv"');
  res.send(csv);
}
