const express = require("express");
const path = require("path");
const db = require("./db");
const app = express();
app.use(express.json());
app.get("/api/mode", (req, res) => res.json({ demo: process.argv.includes("--demo") }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", require("./routes/api"));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: "Server error. Please try again." });
});
db.connect().then(() => app.listen(5000, () => console.log(process.argv.includes("--demo") ? "DEMO MODE (no SQL Server; temporary history): http://localhost:5000" : "SQL Server mode: http://localhost:5000")))
  .catch(err => { console.error("Database connection failed:", err.message); process.exitCode = 1; });
