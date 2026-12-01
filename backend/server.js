const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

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