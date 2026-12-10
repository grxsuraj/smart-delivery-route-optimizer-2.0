require("dotenv").config();
const sql = require("mssql");
let pool;
async function connect() {
  pool = await sql.connect({
    server: process.env.DB_SERVER || "localhost",
    port: Number(process.env.DB_PORT || 1433),
    database: process.env.DB_NAME || "SmartDeliveryDB",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: { encrypt: true, trustServerCertificate: true }
  });
}
async function getAllCities() {
  return (await pool.request().query("SELECT id, name FROM delivery_points ORDER BY id")).recordset;
}
async function getRoutes() {
  return (await pool.request().query("SELECT source_id, destination_id, distance_km FROM routes")).recordset;
}
async function saveDelivery(source, destination, path, distance) {
  await pool.request().input("source", sql.Int, source)
    .input("destination", sql.Int, destination)
    .input("path", sql.NVarChar(1000), path)
    .input("distance", sql.Int, distance)
    .query("INSERT INTO deliveries (source_id, destination_id, route_path, distance_km) VALUES (@source, @destination, @path, @distance)");
}
async function getDeliveries() {
  return (await pool.request().query("SELECT TOP 20 id, route_path, distance_km, created_at FROM deliveries ORDER BY id DESC")).recordset;
}
module.exports = process.argv.includes("--demo")
  ? require("./demoDb")
  : { connect, getAllCities, getRoutes, saveDelivery, getDeliveries };
