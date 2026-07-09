// routes/api.js
// All API endpoints for the Delivery Route Optimizer.
// This is the file to point to when someone asks "where's your API code?"

const express = require("express");
const axios = require("axios");
const db = require("../db");
const { findShortestPath, isUsingCpp } = require("../routeEngine");

const router = express.Router();

const DELAY_THRESHOLD_MIN = 20; // if predicted delay > this, trigger alert
const N8N_WEBHOOK_URL = "http://localhost:5678/webhook-test/delay-alert";

// GET /api/cities - returns all delivery points for the frontend dropdowns
router.get("/cities", (req, res) => {
  const cities = db.getAllCities();
  res.json(cities);
});

// POST /api/find-route - main endpoint: shortest path + delay prediction + n8n alert
router.post("/find-route", async (req, res) => {
  const { source, destination } = req.body;

  const sourceRow = db.getCityByName(source);
  const destRow = db.getCityByName(destination);

  if (!sourceRow || !destRow) {
    return res.status(400).json({ error: "Invalid source or destination" });
  }

  const sourceId = sourceRow.id;
  const destId = destRow.id;

  // 1. Build graph & run Dijkstra (C++ engine, or JS fallback)
  const graph = db.buildGraph();
  const result = findShortestPath(graph, sourceId, destId);

  if (!result.found) {
    return res.status(404).json({ error: "No route exists between these points" });
  }

  const pathIds = result.path;
  const totalTime = result.total_time;

  const idToName = db.getAllCityNames();
  const pathNames = pathIds.map((id) => idToName[id]);

  // 2. Sum historical average delay across every edge in the path
  let totalPredictedDelay = 0;
  for (let i = 0; i < pathIds.length - 1; i++) {
    const routeId = db.getRouteId(pathIds[i], pathIds[i + 1]);
    if (routeId) {
      totalPredictedDelay += db.getAvgDelay(routeId);
    }
  }

  // 3. Check threshold -> trigger n8n if needed
  let alertStatus = "none";
  if (totalPredictedDelay > DELAY_THRESHOLD_MIN) {
    alertStatus = await triggerN8nAlert(pathNames, totalPredictedDelay, pathIds);
  }

  res.json({
    path: pathNames,
    total_time_min: totalTime,
    predicted_delay_min: Math.round(totalPredictedDelay * 10) / 10,
    delay_risk: totalPredictedDelay > DELAY_THRESHOLD_MIN,
    alert_status: alertStatus,
    engine: isUsingCpp() ? "C++ (child_process)" : "JavaScript (fallback)",
  });
});

async function triggerN8nAlert(pathNames, predictedDelay, pathIds) {
  const payload = {
    route: pathNames.join(" -> "),
    predicted_delay_min: Math.round(predictedDelay * 10) / 10,
    threshold: DELAY_THRESHOLD_MIN,
  };

  let status = "logged";
  try {
    const resp = await axios.post(N8N_WEBHOOK_URL, payload, { timeout: 3000 });
    if (resp.status >= 200 && resp.status < 300) status = "sent";
  } catch (err) {
    status = "n8n_unreachable"; // n8n not running - alert still logged in SQL below
  }

  const firstRouteId = pathIds.length > 1 ? db.getRouteId(pathIds[0], pathIds[1]) : null;
  if (firstRouteId) {
    db.insertAlert(firstRouteId, predictedDelay, status);
  }

  return status;
}

module.exports = router;
