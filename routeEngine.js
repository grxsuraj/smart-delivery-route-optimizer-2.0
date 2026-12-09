// Dijkstra: find the minimum-distance path in a directed graph.
function findShortestPath(cities, routes, source, destination) {
  const distances = {}, previous = {}, visited = new Set();
  for (const city of cities) distances[city.id] = Infinity;
  if (!(source in distances) || !(destination in distances)) return null;
  distances[source] = 0;

  while (true) {
    let current = null;
    for (const city of cities) {
      if (!visited.has(city.id) && distances[city.id] < Infinity &&
          (current === null || distances[city.id] < distances[current])) {
        current = city.id;
      }
    }
    if (current === null) return null;
    if (current === destination) break;
    visited.add(current);
    for (const route of routes) {
      if (route.source_id !== current) continue;
      const next = route.destination_id;
      const distance = distances[current] + route.distance_km;
      if (distance < distances[next]) {
        distances[next] = distance;
        previous[next] = current;
      }
    }
  }
  const path = [];
  for (let at = destination; at !== undefined; at = previous[at]) path.unshift(at);
  return { path, distance: distances[destination] };
}
module.exports = { findShortestPath };
