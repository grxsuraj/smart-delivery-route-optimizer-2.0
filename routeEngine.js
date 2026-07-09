// routeEngine.js
// Calls the compiled C++ Dijkstra executable (cpp/dijkstra or cpp/dijkstra.exe)
// via child_process. Falls back to a pure-JavaScript Dijkstra implementation
// if the executable hasn't been compiled yet - same safety-net pattern as
// the Python version, just without needing node-gyp / native addons.

const { spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const EXE_PATH_UNIX = path.join(__dirname, "cpp", "dijkstra");
const EXE_PATH_WIN = path.join(__dirname, "cpp", "dijkstra.exe");

function getExePath() {
    if (fs.existsSync(EXE_PATH_WIN)) return EXE_PATH_WIN;
    if (fs.existsSync(EXE_PATH_UNIX)) return EXE_PATH_UNIX;
    return null;
}

// Builds the stdin input string the C++ program expects.
function buildCppInput(graph, source, destination) {
    const nodeIds = Object.keys(graph).map(Number);
    let input = `${nodeIds.length}\n${source} ${destination}\n`;
    for (const nodeId of nodeIds) {
        const edges = graph[nodeId];
        input += `${nodeId} ${edges.length}`;
        for (const [neighbor, weight] of edges) {
            input += ` ${neighbor} ${weight}`;
        }
        input += "\n";
    }
    return input;
}

function runCppEngine(graph, source, destination) {
    const exePath = getExePath();
    if (!exePath) return null; // not built yet

    const input = buildCppInput(graph, source, destination);
    const result = spawnSync(exePath, [], { input, encoding: "utf-8" });

    if (result.error || !result.stdout) return null;

    const lines = result.stdout.trim().split("\n");
    if (lines[0] === "NOTFOUND") {
        return { path: [], total_time: -1, found: false };
    }

    const totalTime = parseFloat(lines[0].split(" ")[1]);
    const path = lines[1].replace("path:", "").trim().split(" ").map(Number);
    return { path, total_time: totalTime, found: true };
}

// Pure-JavaScript fallback (used if the C++ exe isn't compiled yet)
function jsDijkstra(graph, source, destination) {
    const dist = {
        [source]: 0 };
    const prev = {};
    const visited = new Set();
    const pq = [
        [0, source]
    ]; // simple array-based priority queue

    while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0]);
        const [d, u] = pq.shift();

        if (visited.has(u)) continue;
        visited.add(u);
        if (u === destination) break;

        for (const [v, w] of graph[u] || []) {
            const nd = d + w;
            if (!(v in dist) || nd < dist[v]) {
                dist[v] = nd;
                prev[v] = u;
                pq.push([nd, v]);
            }
        }
    }

    if (!(destination in dist)) {
        return { path: [], total_time: -1, found: false };
    }

    const path = [destination];
    let cur = destination;
    while (cur !== source) {
        cur = prev[cur];
        path.push(cur);
    }
    path.reverse();

    return { path, total_time: dist[destination], found: true };
}

let usingCpp = getExePath() !== null;

function findShortestPath(graph, source, destination) {
    if (usingCpp) {
        const result = runCppEngine(graph, source, destination);
        if (result) return result;
        usingCpp = false; // fall back permanently for this run if exe call fails
    }
    return jsDijkstra(graph, source, destination);
}

module.exports = { findShortestPath, isUsingCpp: () => usingCpp };