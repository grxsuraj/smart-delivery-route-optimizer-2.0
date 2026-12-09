const test = require('node:test');
const assert = require('node:assert/strict');
const { findShortestPath } = require('../routeEngine');
const cities = [1,2,3,4].map(id => ({id}));
const routes = [{source_id:1,destination_id:2,distance_km:5},{source_id:2,destination_id:3,distance_km:2},{source_id:1,destination_id:3,distance_km:10}];
test('chooses shorter multi-hop route', () => assert.deepEqual(findShortestPath(cities,routes,1,3),{path:[1,2,3],distance:7}));
test('unreachable destination', () => assert.equal(findShortestPath(cities,routes,1,4),null));
test('directed routes', () => assert.equal(findShortestPath(cities,routes,3,1),null));
test('same city', () => assert.deepEqual(findShortestPath(cities,routes,1,1),{path:[1],distance:0}));
