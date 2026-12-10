<p align="center">
  <img src="docs/banner.svg" alt="Smart Delivery Route Optimizer" width="100%">
</p>

<p align="center">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Runtime-339933?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express.js-REST_API-222222?style=flat-square">
  <img alt="SQL Server" src="https://img.shields.io/badge/SQL_Server-Database-CC2927?style=flat-square">
  <img alt="Dijkstra" src="https://img.shields.io/badge/Algorithm-Dijkstra-2563EB?style=flat-square">
</p>

<p align="center">
  <a href="#overview">Overview</a> • <a href="#architecture">Architecture</a> • <a href="#route-visualization">Route visualization</a> • <a href="#getting-started">Setup</a> • <a href="#rest-api">API</a>
</p>

## Overview

**Smart Delivery Route Optimizer** is a full-stack route-planning application that calculates the shortest distance between two delivery locations using Dijkstra's algorithm. It combines a JavaScript frontend, Express REST APIs, and Microsoft SQL Server to demonstrate a practical logistics workflow.

| Sample cities | Directed routes | Database tables | REST endpoints |
| :---: | :---: | :---: | :---: |
| **10** | **17** | **3** | **3** |

> This interview edition uses curated sample distances, not live traffic or GPS navigation. It stores calculated delivery plans, not proof of completed deliveries.

## Features

| Feature | Description |
| --- | --- |
| 🚚 Route planning | Select source and destination cities |
| 🧠 Shortest path | JavaScript implementation of Dijkstra's algorithm |
| 📊 Graph visualization | Highlight the calculated path on the city graph |
| 🗄️ Database persistence | Store route plans and retrieve recent history using SQL Server |
| 🔌 REST API | Exchange JSON between frontend and backend |
| 🛡️ Validation | Reject invalid locations and handle unreachable destinations |
| 🧪 Testing | Four automated tests for the route algorithm |

## Architecture

```mermaid
flowchart TD
  A["Browser: HTML, CSS, JS"] -->|"HTTP / JSON"| B["Node.js + Express"]
  B -->|"SELECT cities and routes"| C[("SQL Server")]
  C -->|"Graph data"| B
  B --> D["Dijkstra: routeEngine.js"]
  D -->|"Path + distance"| B
  B -->|"INSERT delivery plan"| C
  B -->|"JSON response"| A
```

### How it works

1. The user selects a source and destination.
2. The frontend sends a POST request to Express.
3. The backend reads the cities and road distances from SQL Server.
4. Dijkstra selects the minimum-distance directed path.
5. The backend saves the calculated route in the deliveries table.
6. The frontend shows the route, distance, highlighted graph and recent plans.

## Route visualization

<p align="center"><img src="docs/route-example.svg" alt="Example graph showing the shortest path from Hyderabad to Delhi via Nagpur" width="100%"></p>

### Example route comparison

| Candidate route | Distance | Result |
| --- | ---: | --- |
| Hyderabad → Nagpur → Delhi | **1,390 km** | ✅ Shortest |
| Hyderabad → Pune → Mumbai → Delhi | 2,110 km | Longer alternative |

The highlighted route saves **720 km** compared with the alternative shown. Both distances are calculated from the sample SQL dataset.

## Technology stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | HTML5, CSS3, JavaScript | UI, Fetch API and SVG graph |
| Runtime | Node.js | Execute backend JavaScript |
| Framework | Express.js | REST routing, middleware, JSON responses |
| Database | Microsoft SQL Server | Store cities, routes and delivery plans |
| Database driver | mssql | Connection pool and parameterized SQL |
| Configuration | dotenv | Load local environment variables |
| Algorithm | Dijkstra | Calculate the minimum-distance path |
| Tests | Node.js test runner | Test algorithm behavior |

## Database design

```mermaid
erDiagram
  DELIVERY_POINTS ||--o{ ROUTES : source
  DELIVERY_POINTS ||--o{ ROUTES : destination
  DELIVERY_POINTS ||--o{ DELIVERIES : source
  DELIVERY_POINTS ||--o{ DELIVERIES : destination
  DELIVERY_POINTS {
    int id PK
    nvarchar name
    float latitude
    float longitude
  }
  ROUTES {
    int id PK
    int source_id FK
    int destination_id FK
    int distance_km
    int avg_time_min
  }
  DELIVERIES {
    int id PK
    int source_id FK
    int destination_id FK
    nvarchar route_path
    int distance_km
    datetime2 created_at
  }
```

| Table | Purpose |
| --- | --- |
| `delivery_points` | City master data |
| `routes` | Directed connections and distance weights |
| `deliveries` | Saved delivery route calculations |

## REST API

| Method | Endpoint | Description |
| :--- | --- | --- |
| GET | `/api/cities` | Retrieve all cities |
| POST | `/api/find-route` | Find and save the shortest route |
| GET | `/api/deliveries` | Retrieve the latest 20 saved plans |

**Example request** — POST `/api/find-route`

```json
{
  "source": "Hyderabad",
  "destination": "Delhi"
}
```

**Expected response with the sample dataset**

```json
{
  "path": ["Hyderabad", "Nagpur", "Delhi"],
  "distance_km": 1390
}
```

| Status | Meaning |
| --- | --- |
| 200 | Successful request |
| 400 | Invalid or identical city selections |
| 404 | No directed route available |
| 500 | Server or database error |

## Project structure

```text
smart-delivery-route-optimizer-2.0/
├── docs/                  # README graphics
├── public/
│   ├── index.html         # Frontend structure
│   ├── style.css          # UI styling
│   └── script.js          # Fetch requests and graph
├── routes/api.js          # REST endpoints
├── test/routeEngine.test.js
├── db.js                  # SQL connection and queries
├── routeEngine.js         # Dijkstra algorithm
├── schema.sql             # Database and sample records
├── server.js              # Express entry point
├── .env.example           # Configuration template
└── package.json           # Dependencies
```

## Quick demo (no SQL Server required)

Run `npm install` and `npm run demo` (PowerShell: `npm.cmd run demo`). Open http://localhost:5000. The demo uses the same sample cities and distances in memory; calculated history resets on restart. It does not connect to SQL Server. Use the normal setup below for persistent MSSQL history.

## Getting started

### Prerequisites

- Node.js and npm
- Microsoft SQL Server and SQL Server Management Studio (SSMS)
- Git (optional)

### 1. Clone the interview edition

```bash
git clone -b interview-simple https://github.com/grxsuraj/smart-delivery-route-optimizer-2.0.git
cd smart-delivery-route-optimizer-2.0
npm install
```

### 2. Set up SQL Server

Run `schema.sql` in SSMS on a fresh SQL Server instance. It creates `SmartDeliveryDB` and seeds the city and route tables. If you already have a database of this name, back it up and verify its tables before running.

Enable SQL Server TCP/IP and configure a SQL login with SELECT access to cities/routes and SELECT/INSERT access to deliveries.

### 3. Configure environment variables

Copy `.env.example` to `.env` and enter your own local configuration:

```dotenv
DB_SERVER=localhost
DB_PORT=1433
DB_NAME=SmartDeliveryDB
DB_USER=delivery_user
DB_PASSWORD=replace_me
```

Never commit real credentials. The local connection trusts the SQL Server certificate for development only; use a trusted certificate in production.

### 4. Run the application

```bash
npm start
```

Open [http://localhost:5000](http://localhost:5000).

## Testing

```bash
npm test
```

| Test case | Expected result |
| --- | --- |
| Multi-hop route | Chooses the shorter path |
| Unreachable node | Returns null |
| Directed edges | Does not assume reverse connectivity |
| Same node (algorithm) | Returns distance zero |

The algorithm tests have passed locally. Live SQL Server connectivity and full end-to-end testing remain to be verified.

## Limitations and future scope

| Current limitation | Possible extension |
| --- | --- |
| Fixed sample distances | Live map and traffic data |
| Single source and destination | Multiple delivery stops and fleet scheduling |
| Directed sample graph | More comprehensive road network |
| Local database setup | Deployment with managed SQL Server |

The simplified edition deliberately excludes C++ integration, historical delay prediction and n8n automation.

## Author

**Suraj Pathan** · [GitHub profile](https://github.com/grxsuraj)

<p align="center"><sub>Built to explore backend development, REST APIs, SQL and practical graph algorithms.</sub></p>
