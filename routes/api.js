const express = require("express");
const db = require("../db");
const { findShortestPath } = require("../routeEngine");
const router = express.Router();

router.get("/cities", async (req, res, next) => {
  try { res.json(await db.getAllCities()); } catch (err) { next(err); }
});
router.post("/find-route", async (req, res, next) => {
  try {
    const { source, destination } = req.body || {};
    const cities = await db.getAllCities();
    const start = cities.find(c => c.name === source);
    const end = cities.find(c => c.name === destination);
    if (!start || !end || start.id === end.id)
      return res.status(400).json({ error: "Select two different valid cities." });
    const result = findShortestPath(cities, await db.getRoutes(), start.id, end.id);
    if (!result) return res.status(404).json({ error: "No route exists." });
    const path = result.path.map(id => cities.find(c => c.id === id).name);
    await db.saveDelivery(start.id, end.id, path.join(" -> "), result.distance);
    res.json({ path, distance_km: result.distance });
  } catch (err) { next(err); }
});
router.get("/deliveries", async (req, res, next) => {
  try { res.json(await db.getDeliveries()); } catch (err) { next(err); }
});
module.exports = router;
