const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const pool = require("./db");
const coursesRouter = require("./routes/courseRoutes");
const timetableRouter = require("./routes/timetableRoutes");
const attendanceRouter = require("./routes/attendanceRoutes");
const noteRouter = require("./routes/noteRoutes");
const eventRouter = require("./routes/eventRoutes");
const authRouter = require("./routes/authRoutes");
const requireAuth = require("./middleware/authMiddleware");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";

const TASK_COLUMNS = `id, title, priority, COALESCE(due_date::text, '') AS "dueDate", completed`;

// Online hosting ke proxy ke peeche asli IP pehchanne ke liye
if (isProduction) {
  app.set("trust proxy", 1);
}

// Surakshaa ke headers
app.use(helmet({ contentSecurityPolicy: false }));

// CORS sirf development mein chahiye (frontend 5500 pe, backend 3000 pe).
// Online ek hi address se sab chalta hai, to CORS ki zaroorat nahi.
if (!isProduction) {
  app.use(cors());
}

app.use(express.json({ limit: "100kb" }));

// Login aur signup ki bahut zyada koshish rokna
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again in a few minutes." },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use("/api/auth", authRouter);
app.use("/api/tasks", requireAuth);
app.use("/api/courses", requireAuth, coursesRouter);
app.use("/api/timetable", requireAuth, timetableRouter);
app.use("/api/attendance", requireAuth, attendanceRouter);
app.use("/api/notes", requireAuth, noteRouter);
app.use("/api/events", requireAuth, eventRouter);

// READ: saare tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = $1 ORDER BY id`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// CREATE: naya task
app.post("/api/tasks", async (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO tasks (user_id, title, priority, due_date)
       VALUES ($1, $2, $3, $4)
       RETURNING ${TASK_COLUMNS}`,
      [req.user.id, title.trim(), priority || "medium", dueDate || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// UPDATE: edit ya complete
app.patch("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid task id" });
  }
  try {
    const existing = await pool.query(
      `SELECT title, priority, due_date::text AS due_date, completed
       FROM tasks WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ error: "Task not found" });
    }
    const current = existing.rows[0];
    const body = req.body;

    const title = body.title !== undefined ? body.title : current.title;
    const priority = body.priority !== undefined ? body.priority : current.priority;
    const dueDate = body.dueDate !== undefined ? (body.dueDate || null) : current.due_date;
    const completed = body.completed !== undefined ? body.completed : current.completed;

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, priority = $2, due_date = $3, completed = $4
       WHERE id = $5 AND user_id = $6
       RETURNING ${TASK_COLUMNS}`,
      [title, priority, dueDate, completed, id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE: task hatana
app.delete("/api/tasks/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid task id" });
  }
  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2",
      [id, req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS time");
    res.json({ status: "ok", time: result.rows[0].time });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: "error", error: "Database connection failed" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "StudentHub server is running" });
});

// Jo /api route nahi mila uske liye JSON error
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Frontend ki files dikhana (sirf frontend folder, backend nahi)
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.listen(PORT, (err) => {
  if (err) {
    console.error("Server failed to start:", err.message);
    return;
  }
  console.log(`Server running on http://localhost:${PORT}`);
});