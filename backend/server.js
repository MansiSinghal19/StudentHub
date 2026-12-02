const express = require("express");
const pool = require("./db");
const app = express();
const PORT = 3000;

app.use(express.json());

let tasks = [
  { id: 1, title: "Finish DBMS assignment", priority: "high", dueDate: "2026-12-05", completed: false },
  { id: 2, title: "Revise DSA", priority: "medium", dueDate: "2026-12-07", completed: false },
];
let nextId = 3;

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }
  const task = {
    id: nextId++,
    title: title.trim(),
    priority: priority || "medium",
    dueDate: dueDate || "",
    completed: false,
  };
  tasks.push(task);
  res.status(201).json(task);
});

app.patch("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }
  const { title, priority, dueDate, completed } = req.body;
  if (title !== undefined) task.title = title;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (completed !== undefined) task.completed = completed;
  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }
  tasks.splice(index, 1);
  res.json({ message: "Task deleted" });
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
  res.json({ status: "ok", message: "StudentHub server is running with nodemon" });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error("Server failed to start:", err.message);
    return;
  }
  console.log(`Server running on http://localhost:${PORT}`);
});