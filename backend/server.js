const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

let tasks = [
  { id: 1, title: "Finish DBMS assignment", priority: "high", dueDate: "2026-12-05", completed: false },
  { id: 2, title: "Revise DSA", priority: "medium", dueDate: "2026-12-07", completed: false },
];

app.get("/api/tasks", (req, res) => {
  res.json(tasks);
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