const express = require("express");
const pool = require("../db");

const router = express.Router();


const TYPES = ["subject", "personal"];

const COLUMNS = `id, type, course_id AS "courseId", title, content,
  to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "createdAt",
  to_char(updated_at, 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "updatedAt"`;

// Personal note ka courseId hamesha null. Subject note ka course check hota hai.
async function resolveCourse(type, courseId ,userId) {
  if (type !== "subject" || courseId === undefined || courseId === null || courseId === "") {
    return { value: null };
  }
  const id = Number(courseId);
  if (!Number.isInteger(id)) {
    return { error: "Invalid course id" };
  }
  const found = await pool.query(
    "SELECT 1 FROM courses WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  if (found.rowCount === 0) {
    return { error: "Course not found" };
  }
  return { value: id };
}

function validateNote(n) {
  if (!TYPES.includes(n.type)) return "Type must be subject or personal";
  if (!n.title || !String(n.title).trim()) return "Title is required";
  if (!n.content || !String(n.content).trim()) return "Content is required";
  return null;
}

// READ: saare notes
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM notes WHERE user_id = $1 ORDER BY id`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE: naya note
router.post("/", async (req, res) => {
  const { type, courseId, title, content } = req.body;
  const problem = validateNote({ type, title, content });
  if (problem) {
    return res.status(400).json({ error: problem });
  }
  try {
    const course = await resolveCourse(type, courseId , req.user.id);
    if (course.error) {
      return res.status(400).json({ error: course.error });
    }
    const result = await pool.query(
      `INSERT INTO notes (user_id, type, course_id, title, content)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${COLUMNS}`,
      [req.user.id, type, course.value, String(title).trim(), String(content).trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE: note edit
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid note id" });
  }
  try {
    const existing = await pool.query(
      `SELECT ${COLUMNS} FROM notes WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Note not found" });
    }
    const current = existing.rows[0];
    const b = req.body;
    const merged = {
      type: b.type !== undefined ? b.type : current.type,
      title: b.title !== undefined ? b.title : current.title,
      content: b.content !== undefined ? b.content : current.content,
      courseId: b.courseId !== undefined ? b.courseId : current.courseId,
    };
    const problem = validateNote(merged);
    if (problem) {
      return res.status(400).json({ error: problem });
    }
    const course = await resolveCourse(merged.type, merged.courseId , req.user.id);
    if (course.error) {
      return res.status(400).json({ error: course.error });
    }
    const result = await pool.query(
      `UPDATE notes
       SET type = $1, course_id = $2, title = $3, content = $4, updated_at = NOW()
       WHERE id = $5 AND user_id = $6
       RETURNING ${COLUMNS}`,
      [merged.type, course.value, String(merged.title).trim(), String(merged.content).trim(), id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE: note hatana
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid note id" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM notes WHERE id = $1 AND user_id = $2",
      [id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json({ message: "Note deleted" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;