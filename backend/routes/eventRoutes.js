const express = require("express");
const pool = require("../db");

const router = express.Router();

// Login Din 5 mein banega. Tab tak sab data user 1 (Dev User) ka hai.
const TEMP_USER_ID = 1;

// Frontend ke options: event wale din, 1 din pehle, 2 din pehle, 1 hafta pehle
const REMINDERS = [0, 1, 2, 7];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const COLUMNS = `id, title, COALESCE(description, '') AS description,
  to_char(event_date, 'YYYY-MM-DD') AS date, reminder`;

function validateEvent(e) {
  if (!e.title || !String(e.title).trim()) return "Title is required";
  if (!DATE_PATTERN.test(e.date || "") || Number.isNaN(Date.parse(e.date))) {
    return "Date must be YYYY-MM-DD";
  }
  if (!REMINDERS.includes(e.reminder)) return "Reminder must be 0, 1, 2 or 7";
  return null;
}

// READ: saare events
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM calendar_events WHERE user_id = $1 ORDER BY event_date, id`,
      [TEMP_USER_ID]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE: naya event
router.post("/", async (req, res) => {
  const { title, description, date } = req.body;
  const reminder = req.body.reminder === undefined ? 1 : Number(req.body.reminder);
  const problem = validateEvent({ title, date, reminder });
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  try {
    const result = await pool.query(
      `INSERT INTO calendar_events (user_id, title, description, event_date, reminder)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${COLUMNS}`,
      [TEMP_USER_ID, String(title).trim(), description || null, date, reminder]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE: event edit
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid event id" });
  }
  try {
    const existing = await pool.query(
      `SELECT ${COLUMNS} FROM calendar_events WHERE id = $1 AND user_id = $2`,
      [id, TEMP_USER_ID]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    const current = existing.rows[0];
    const b = req.body;
    const merged = {
      title: b.title !== undefined ? b.title : current.title,
      description: b.description !== undefined ? b.description : current.description,
      date: b.date !== undefined ? b.date : current.date,
      reminder: b.reminder !== undefined ? Number(b.reminder) : current.reminder,
    };
    const problem = validateEvent(merged);
    if (problem) {
      return res.status(400).json({ error: problem });
    }
    const result = await pool.query(
      `UPDATE calendar_events
       SET title = $1, description = $2, event_date = $3, reminder = $4
       WHERE id = $5 AND user_id = $6
       RETURNING ${COLUMNS}`,
      [String(merged.title).trim(), merged.description || null, merged.date, merged.reminder, id, TEMP_USER_ID]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE: event hatana
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid event id" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM calendar_events WHERE id = $1 AND user_id = $2",
      [id, TEMP_USER_ID]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Event not found" });
    }
    res.json({ message: "Event deleted" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;