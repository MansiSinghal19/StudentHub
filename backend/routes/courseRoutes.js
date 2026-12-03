const express = require("express");
const pool = require("../db");

const router = express.Router();

// Login Din 6 mein banega. Tab tak sab data user 1 (Dev User) ka hai.
const TEMP_USER_ID = 1;

const COURSE_COLUMNS = `id, name, code, instructor, credits::float AS credits, semester`;

// READ: saare courses
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COURSE_COLUMNS} FROM courses WHERE user_id = $1 ORDER BY id`,
      [TEMP_USER_ID]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE: naya course
router.post("/", async (req, res) => {
  const { name, code, instructor, credits, semester } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: "Course name is required" });
  }
  const creditsValue = credits === "" || credits === undefined ? null : credits;
  if (creditsValue !== null && Number.isNaN(Number(creditsValue))) {
    return res.status(400).json({ error: "Credits must be a number" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO courses (user_id, name, code, instructor, credits, semester)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COURSE_COLUMNS}`,
      [TEMP_USER_ID, String(name).trim(), code || null, instructor || null, creditsValue, semester || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE: course edit
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid course id" });
  }
  try {
    const existing = await pool.query(
      `SELECT ${COURSE_COLUMNS} FROM courses WHERE id = $1 AND user_id = $2`,
      [id, TEMP_USER_ID]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }
    const current = existing.rows[0];
    const b = req.body;

    const name = b.name !== undefined ? b.name : current.name;
    const code = b.code !== undefined ? b.code : current.code;
    const instructor = b.instructor !== undefined ? b.instructor : current.instructor;
    const semester = b.semester !== undefined ? b.semester : current.semester;
    const credits = b.credits !== undefined ? (b.credits === "" ? null : b.credits) : current.credits;
    if (credits !== null && Number.isNaN(Number(credits))) {
      return res.status(400).json({ error: "Credits must be a number" });
    }

    const result = await pool.query(
      `UPDATE courses
       SET name = $1, code = $2, instructor = $3, credits = $4, semester = $5
       WHERE id = $6 AND user_id = $7
       RETURNING ${COURSE_COLUMNS}`,
      [name, code, instructor, credits, semester, id, TEMP_USER_ID]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE: course hatana
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid course id" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM courses WHERE id = $1 AND user_id = $2",
      [id, TEMP_USER_ID]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json({ message: "Course deleted" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;