// server.js
// Entry point. Creates the Express app, serves the frontend, and mounts the API routes.

const express = require("express");
const path = require("path");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api", apiRoutes);

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
});