const express = require("express");
const pool = require("../db");

const router = express.Router();

// Login Din 5 mein banega. Tab tak sab data user 1 (Dev User) ka hai.
const TEMP_USER_ID = 1;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TIME_PATTERN = /^\d{2}:\d{2}$/;

const COLUMNS = `id, day, course, COALESCE(teacher, '') AS teacher,
  to_char(start_time, 'HH24:MI') AS "startTime",
  to_char(end_time, 'HH24:MI') AS "endTime",
  COALESCE(room, '') AS room`;

function validateEntry(e) {
  if (!DAYS.includes(e.day)) return "Valid day is required";
  if (!e.course || !String(e.course).trim()) return "Course is required";
  if (!TIME_PATTERN.test(e.startTime || "")) return "Start time must be HH:MM";
  if (!TIME_PATTERN.test(e.endTime || "")) return "End time must be HH:MM";
  if (e.endTime <= e.startTime) return "End time must be after start time";
  return null;
}

// READ: poora timetable
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM timetable_entries WHERE user_id = $1 ORDER BY id`,
      [TEMP_USER_ID]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE: nayi class
router.post("/", async (req, res) => {
  const { day, course, teacher, startTime, endTime, room } = req.body;
  const problem = validateEntry({ day, course, startTime, endTime });
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  try {
    const result = await pool.query(
      `INSERT INTO timetable_entries (user_id, day, course, teacher, start_time, end_time, room)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${COLUMNS}`,
      [TEMP_USER_ID, day, String(course).trim(), teacher || null, startTime, endTime, room || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE: class edit
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid timetable id" });
  }
  try {
    const existing = await pool.query(
      `SELECT ${COLUMNS} FROM timetable_entries WHERE id = $1 AND user_id = $2`,
      [id, TEMP_USER_ID]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Timetable entry not found" });
    }
    const current = existing.rows[0];
    const b = req.body;
    const merged = {
      day: b.day !== undefined ? b.day : current.day,
      course: b.course !== undefined ? b.course : current.course,
      teacher: b.teacher !== undefined ? b.teacher : current.teacher,
      startTime: b.startTime !== undefined ? b.startTime : current.startTime,
      endTime: b.endTime !== undefined ? b.endTime : current.endTime,
      room: b.room !== undefined ? b.room : current.room,
    };
    const problem = validateEntry(merged);
    if (problem) {
      return res.status(400).json({ error: problem });
    }
    const result = await pool.query(
      `UPDATE timetable_entries
       SET day = $1, course = $2, teacher = $3, start_time = $4, end_time = $5, room = $6
       WHERE id = $7 AND user_id = $8
       RETURNING ${COLUMNS}`,
      [merged.day, String(merged.course).trim(), merged.teacher || null, merged.startTime, merged.endTime, merged.room || null, id, TEMP_USER_ID]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE: class hatana
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid timetable id" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM timetable_entries WHERE id = $1 AND user_id = $2",
      [id, TEMP_USER_ID]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Timetable entry not found" });
    }
    res.json({ message: "Timetable entry deleted" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;