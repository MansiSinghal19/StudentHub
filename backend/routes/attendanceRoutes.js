const express = require("express");
const pool = require("../db");

const router = express.Router();


const STATUSES = ["Present", "Absent", "No Class"];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const COLUMNS = `record_id AS "recordId", to_char(date, 'YYYY-MM-DD') AS date, course, status`;

// READ: saari attendance
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM attendance_records WHERE user_id = $1 ORDER BY date, id`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// UPSERT: attendance mark ya update (ek recordId ka ek hi record)
router.put("/", async (req, res) => {
  const { recordId, date, course, status } = req.body;
  if (!recordId || !String(recordId).trim()) {
    return res.status(400).json({ error: "recordId is required" });
  }
  if (!DATE_PATTERN.test(date || "") || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ error: "Date must be YYYY-MM-DD" });
  }
  if (!course || !String(course).trim()) {
    return res.status(400).json({ error: "Course is required" });
  }
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: "Status must be Present, Absent or No Class" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO attendance_records (user_id, record_id, date, course, status)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, record_id)
       DO UPDATE SET date = EXCLUDED.date, course = EXCLUDED.course, status = EXCLUDED.status
       RETURNING ${COLUMNS}`,
      [req.user.id, String(recordId).trim(), date, String(course).trim(), status]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;