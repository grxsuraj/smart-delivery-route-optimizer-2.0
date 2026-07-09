# Smart Delivery Route Optimizer (Node.js / Express Version)

C++ Dijkstra engine + SQL delay history + **Express.js API** + n8n automated alerts.

> This is the Node.js/Express rewrite of the project. No Python is used
> anywhere — the backend is Express, the database layer uses
> `better-sqlite3`, and the C++ engine is called via `child_process`
> instead of pybind11 (which is Python-specific).

## Tech Stack — What's Used Where

| Technology | File(s) | Purpose |
|---|---|---|
| Node.js | Whole backend | JavaScript runtime for the server |
| Express.js | `server.js`, `routes/api.js` | REST API framework |
| JavaScript | `public/script.js`, all `.js` files | Frontend + backend logic |
| SQL (SQLite) | `schema.sql` | Database schema, tables, queries |
| better-sqlite3 | `db.js` | Node ↔ SQL database connector |
| C++ | `cpp/dijkstra.cpp` | Dijkstra shortest-path algorithm |
| child_process (Node built-in) | `routeEngine.js` | Calls the compiled C++ program |
| HTML | `public/index.html` | Page structure |
| CSS | `public/style.css` | Styling |
| axios | `routes/api.js` | Sends webhook requests to n8n |
| n8n | `n8n_workflow.json` | Automation - alert routing |

## Screenshots

**n8n Workflow — Webhook → Severity Check → Alert Routing**
![n8n Workflow](screenshots/n8n_workflow.png)

**App Demo**
![App Demo](screenshots/app_demo.png)
> Add your own screenshot here after running the Node version — the
> "Engine" label will show `C++ (child_process)` or `JavaScript (fallback)`
> instead of the Python labels from the earlier version.

## Folder Structure
```
route_optimizer_node/
├── server.js           # Express entry point - creates app, serves frontend, mounts API
├── routes/
│   └── api.js           # ALL API endpoints (/api/cities, /api/find-route) - THIS is your API code
├── db.js                 # Database helper functions (better-sqlite3)
├── routeEngine.js        # Calls the C++ exe via child_process, falls back to JS Dijkstra
├── cpp/
│   └── dijkstra.cpp      # Standalone C++ Dijkstra program (reads stdin, writes stdout)
├── public/
│   ├── index.html        # Frontend page structure
│   ├── style.css         # All CSS styling
│   └── script.js         # All frontend JS logic
├── schema.sql             # SQL schema + sample data (10 Indian cities)
├── package.json
└── n8n_workflow.json      # Importable n8n workflow (unchanged - language independent)
```

### Where's the API code specifically?
`routes/api.js` — every `router.get(...)` / `router.post(...)` in that file
is one API endpoint. `server.js` just wires everything together.

## How the C++ Integration Works (Important - Read This)

Python uses `pybind11` to call C++ directly as a native module. Node.js
integration for native C++ (via `node-addon-api`/N-API) needs build tools
like `node-gyp`, Visual Studio Build Tools on Windows, etc. — a heavy setup
for a placement project.

Instead, this version compiles the C++ Dijkstra logic into a **standalone
executable** (`dijkstra.exe` on Windows) and Node calls it using
`child_process` — sending the graph data via stdin and reading the result
back from stdout. Same DSA depth, much simpler build process.

**If the .exe isn't compiled, the app still works** — `routeEngine.js`
automatically falls back to a pure-JavaScript Dijkstra implementation.

## Setup Steps (in order)

### 1. Install Node.js dependencies
```bash
npm install
```
This installs `express`, `better-sqlite3`, and `axios`.

### 2. Create the SQLite database from schema
Using the `sqlite3` command line tool (if you have it):
```bash
sqlite3 route_optimizer.db < schema.sql
```
If you don't have the `sqlite3` CLI installed, you can also do this with
one Node command instead:
```bash
node -e "const db=require('better-sqlite3')('route_optimizer.db'); db.exec(require('fs').readFileSync('schema.sql','utf-8')); console.log('DB ready');"
```

### 3. Build the C++ module (optional but recommended)
You need a C++ compiler. On Windows, the easiest option is **MinGW-w64**
(installs `g++`) or using WSL. Once you have `g++` available:
```bash
cd cpp
g++ -std=c++17 -O2 -o dijkstra.exe dijkstra.cpp
cd ..
```
> If this step fails or you skip it, the app automatically falls back to
> the JavaScript Dijkstra implementation — the app still runs, just
> without the C++ engine. Good to know so a build issue doesn't block
> your demo.

### 4. Run n8n (separate terminal)
```bash
npx n8n
```
Open `http://localhost:5678` → Import `n8n_workflow.json` → Activate the
workflow. Update the webhook URL in `routes/api.js`
(`N8N_WEBHOOK_URL` constant) to match your Test URL / Production URL from
n8n.

### 5. Run the Express server
```bash
npm start
```
Open `http://localhost:5000` in your browser.

## How It Works (for interview explanation)
1. User selects source + destination on the frontend, clicks "Check Route"
2. Express builds the graph from the SQL `routes` table and calls the C++
   engine (via `child_process`) — or the JS fallback — to get the shortest
   time-path
3. Express queries `delay_history` for each edge in that path and sums the
   average historical delay
4. If total predicted delay > threshold (20 min), Express calls the n8n
   webhook automatically (using `axios`)
5. n8n checks severity (>= 40 min = critical vs moderate) and routes to
   the appropriate alert, while Express logs the alert in the SQL `alerts`
   table regardless of whether n8n is reachable

## Resume Bullet
> Built a delivery route optimization system with an Express.js REST API,
> a C++ Dijkstra shortest-path engine integrated via child_process, a
> SQLite database (better-sqlite3) for routes and delay history, a
> JavaScript/HTML/CSS dashboard, and an n8n workflow for automated delay
> alerts.

## Notes
- Data is manually curated (not a live dataset) — kept intentionally small
  and scoped for a placement/internship project.
- If n8n isn't running, the app still works — alerts are logged in SQL
  with status `n8n_unreachable` instead of failing the whole request.
