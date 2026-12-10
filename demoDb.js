// Demo data matches schema.sql. History is temporary and resets when the server stops.
const cities = [
  {
    "id": 1,
    "name": "Hyderabad"
  },
  {
    "id": 2,
    "name": "Bangalore"
  },
  {
    "id": 3,
    "name": "Chennai"
  },
  {
    "id": 4,
    "name": "Pune"
  },
  {
    "id": 5,
    "name": "Mumbai"
  },
  {
    "id": 6,
    "name": "Delhi"
  },
  {
    "id": 7,
    "name": "Kolkata"
  },
  {
    "id": 8,
    "name": "Nagpur"
  },
  {
    "id": 9,
    "name": "Ahmedabad"
  },
  {
    "id": 10,
    "name": "Jaipur"
  }
];
const routes = [
  {
    "source_id": 1,
    "destination_id": 2,
    "distance_km": 570
  },
  {
    "source_id": 1,
    "destination_id": 3,
    "distance_km": 625
  },
  {
    "source_id": 1,
    "destination_id": 4,
    "distance_km": 560
  },
  {
    "source_id": 1,
    "destination_id": 8,
    "distance_km": 500
  },
  {
    "source_id": 2,
    "destination_id": 3,
    "distance_km": 350
  },
  {
    "source_id": 2,
    "destination_id": 9,
    "distance_km": 980
  },
  {
    "source_id": 3,
    "destination_id": 4,
    "distance_km": 1170
  },
  {
    "source_id": 4,
    "destination_id": 5,
    "distance_km": 150
  },
  {
    "source_id": 4,
    "destination_id": 8,
    "distance_km": 720
  },
  {
    "source_id": 5,
    "destination_id": 9,
    "distance_km": 530
  },
  {
    "source_id": 5,
    "destination_id": 6,
    "distance_km": 1400
  },
  {
    "source_id": 6,
    "destination_id": 10,
    "distance_km": 280
  },
  {
    "source_id": 6,
    "destination_id": 7,
    "distance_km": 1500
  },
  {
    "source_id": 8,
    "destination_id": 6,
    "distance_km": 890
  },
  {
    "source_id": 8,
    "destination_id": 7,
    "distance_km": 1000
  },
  {
    "source_id": 9,
    "destination_id": 10,
    "distance_km": 660
  },
  {
    "source_id": 10,
    "destination_id": 6,
    "distance_km": 280
  }
];
const deliveries = [];
let nextId = 1;
async function connect() {}
async function getAllCities() { return cities; }
async function getRoutes() { return routes; }
async function saveDelivery(source, destination, path, distance) {
  deliveries.unshift({ id: nextId++, route_path: path, distance_km: distance, created_at: new Date().toISOString() });
  if (deliveries.length > 20) deliveries.pop();
}
async function getDeliveries() { return deliveries; }
module.exports = { connect, getAllCities, getRoutes, saveDelivery, getDeliveries };
