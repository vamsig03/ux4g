// db.js
import pkg from "pg";
const { Pool } = pkg;

// Use environment variable if present, otherwise fall back to the hard-coded string
const connectionString =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_XsQ5DEqvikr4@ep-steep-fog-aheko1xw-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

// Create a Pool instance and export it as a named export.
// Also export an async init function that tests the connection so the server can
// call it explicitly and log a clear error if connection fails.
export const pool = new Pool({
  connectionString,
  // Pool tuning: keep a small number of connections, set idle timeout and a short connection timeout
  max: 5,
  idleTimeoutMillis: 30000, // 30s
  connectionTimeoutMillis: 5000, // 5s
  // Enable TCP keep-alive on sockets to help with some cloud providers closing idle sockets
  keepAlive: true,
  ssl: { rejectUnauthorized: false },
});

// Periodic keep-alive ping: some cloud DBs/serverless pools close idle connections.
// A lightweight periodic query keeps the connection active and helps detect broken
// connections early. Interval is 55 seconds to be under common idle timeouts.
const KEEP_ALIVE_INTERVAL_MS = 55 * 1000;
let keepAliveTimer = null;

function startKeepAlive() {
  if (keepAliveTimer) return;
  keepAliveTimer = setInterval(async () => {
    try {
      await pool.query("SELECT 1");
      // console.debug("DB ping OK"); // left quiet to avoid noisy logs
    } catch (err) {
      console.error("DB keep-alive ping failed:", err?.message || err);
    }
  }, KEEP_ALIVE_INTERVAL_MS);
}

function stopKeepAlive() {
  if (keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

export async function initDB() {
  try {
    const client = await pool.connect();
    // release immediately - we just wanted to test connectivity
    client.release();
    console.log("✅ Connected to Cloud PostgreSQL");
    // start periodic keep-alive pings after successful connection test
    startKeepAlive();
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    // rethrow so the caller can decide what to do (exit/start without DB)
    throw err;
  }
}

// Default export kept for compatibility
export default pool;

// Graceful shutdown helper: stop keep-alive and close pool
async function shutdown() {
  try {
    stopKeepAlive();
    await pool.end();
    console.log("✅ DB pool has ended gracefully");
  } catch (err) {
    console.error("Error while shutting down DB pool:", err);
  }
}

// Listen for process termination signals to close pool cleanly
process.on("SIGINT", async () => {
  console.log("SIGINT received - shutting down DB pool...");
  await shutdown();
  process.exit(0);
});
process.on("SIGTERM", async () => {
  console.log("SIGTERM received - shutting down DB pool...");
  await shutdown();
  process.exit(0);
});
