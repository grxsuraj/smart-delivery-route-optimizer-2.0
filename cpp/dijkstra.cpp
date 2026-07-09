// dijkstra.cpp
// Standalone shortest-path engine. Compiled to an .exe and called from
// Node.js via child_process (no native addon / node-gyp needed).
//
// INPUT (via stdin):
//   line 1: numNodes
//   line 2: source destination
//   next numNodes lines: nodeId numEdges (neighborId weight)*
//
// OUTPUT (via stdout):
//   "FOUND totalTime\npath: id1 id2 id3 ..."
//   or "NOTFOUND"

#include <iostream>
#include <vector>
#include <queue>
#include <unordered_map>
#include <limits>

using namespace std;

int main() {
    int numNodes;
    cin >> numNodes;

    int source, destination;
    cin >> source >> destination;

    unordered_map<int, vector<pair<int, double>>> graph;

    for (int i = 0; i < numNodes; i++) {
        int nodeId, numEdges;
        cin >> nodeId >> numEdges;
        for (int j = 0; j < numEdges; j++) {
            int neighbor;
            double weight;
            cin >> neighbor >> weight;
            graph[nodeId].push_back({neighbor, weight});
        }
    }

    // ---- Dijkstra's algorithm (min-heap based) ----
    unordered_map<int, double> dist;
    unordered_map<int, int> prev;
    using PQItem = pair<double, int>;
    priority_queue<PQItem, vector<PQItem>, greater<PQItem>> pq;

    dist[source] = 0.0;
    pq.push({0.0, source});

    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();

        if (dist.count(u) && d > dist[u]) continue;
        if (u == destination) break;

        for (auto& [v, w] : graph[u]) {
            double newDist = d + w;
            if (!dist.count(v) || newDist < dist[v]) {
                dist[v] = newDist;
                prev[v] = u;
                pq.push({newDist, v});
            }
        }
    }

    if (!dist.count(destination)) {
        cout << "NOTFOUND" << endl;
        return 0;
    }

    vector<int> path;
    int current = destination;
    path.push_back(current);
    while (current != source) {
        current = prev[current];
        path.push_back(current);
    }

    cout << "FOUND " << dist[destination] << endl;
    cout << "path:";
    for (auto it = path.rbegin(); it != path.rend(); ++it) {
        cout << " " << *it;
    }
    cout << endl;

    return 0;
}
