# Smart Delivery Route Optimizer — Interview Edition

A beginner-friendly Node.js/Express project that finds the minimum-distance delivery path using JavaScript Dijkstra and saves calculated delivery plans in Microsoft SQL Server. Uses curated sample distances, not live traffic or a navigation service. Routes are directed.

## Setup
1. In SSMS, run schema.sql on a fresh SQL Server database instance (it creates SmartDeliveryDB). If you already have a database with this name, back it up and verify its tables before running.
2. Enable SQL Server TCP/IP and use a SQL login with SELECT permission on delivery_points, routes and SELECT/INSERT on deliveries. Configure the server and port for your instance.
3. Copy .env.example to .env and fill in the SQL login details. Do not commit .env.
4. Run `npm install`, then `npm start`. Open http://localhost:5000.
5. Run `npm test` for algorithm tests.

The connection trusts the local SQL Server certificate for development only. Use a trusted certificate for production.

## Files
- server.js: Express setup and static frontend.
- routes/api.js: GET /api/cities, POST /api/find-route, GET /api/deliveries.
- db.js: SQL connection and parameterized queries.
- routeEngine.js: Dijkstra algorithm using shortest known distance and visited nodes.
- schema.sql: three tables and sample cities/routes.
- public/: HTML, CSS and browser JavaScript.

## Interview explanation
The frontend sends source and destination using POST. Express fetches city and route records from SQL Server. Dijkstra repeatedly selects the unvisited city with the smallest known distance and relaxes outgoing edges. The API saves the computed path and distance in the delivery history and returns JSON. The graph shows the selected path. These records represent route plans, not completed deliveries.

C++, delay prediction and n8n are removed from this edition.
