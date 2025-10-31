// server.js
import express from "express";
import { pool, initDB } from "./db.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("🚀 Backend is running successfully!");
});

app.get("/api/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.json(result.rows);
  } catch (err) {
    console.error("Error executing query:", err?.message || err);
    res.status(500).json({ error: "Database query failed" });
  }
});

// Initialize DB connection before starting server so we get a clear failure
// if the DB credentials/network are wrong.
try {
  // top-level await is supported in Node >= 14.8 when using ESM; Node v22 supports it.
  await initDB();
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
} catch (err) {
  console.error("Failed to start server due to DB connection error.");
  // Exit with non-zero so orchestration/process managers know startup failed.
  process.exit(1);
}
