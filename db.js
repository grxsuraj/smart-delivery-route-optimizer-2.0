// db.js
// Database connection + query helper functions, using better-sqlite3
// (synchronous, no callback/promise juggling - simpler for this project).

const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "route_optimizer.db"));

function buildGraph() {
  const rows = db.prepare("SELECT source_id, destination_id, avg_time_min FROM routes").all();
  const graph = {};
  for (const r of rows) {
    if (!graph[r.source_id]) graph[r.source_id] = [];
    graph[r.source_id].push([r.destination_id, r.avg_time_min]);
  }
  return graph;
}

function getRouteId(nodeA, nodeB) {
  const row = db
    .prepare("SELECT id FROM routes WHERE source_id = ? AND destination_id = ?")
    .get(nodeA, nodeB);
  return row ? row.id : null;
}

function getAvgDelay(routeId) {
  const row = db
    .prepare("SELECT AVG(actual_delay_min) as avg_delay FROM delay_history WHERE route_id = ?")
    .get(routeId);
  return row && row.avg_delay !== null ? row.avg_delay : 0;
}

function getAllCityNames() {
  const rows = db.prepare("SELECT id, name FROM delivery_points").all();
  const map = {};
  for (const r of rows) map[r.id] = r.name;
  return map;
}

function getCityByName(name) {
  return db.prepare("SELECT id FROM delivery_points WHERE name = ?").get(name);
}

function getAllCities() {
  return db.prepare("SELECT id, name, latitude, longitude FROM delivery_points").all();
}

function insertAlert(routeId, predictedDelay, status) {
  db.prepare(
    "INSERT INTO alerts (route_id, predicted_delay, status) VALUES (?, ?, ?)"
  ).run(routeId, predictedDelay, status);
}

module.exports = {
  buildGraph,
  getRouteId,
  getAvgDelay,
  getAllCityNames,
  getCityByName,
  getAllCities,
  insertAlert,
};
