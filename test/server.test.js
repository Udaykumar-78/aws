const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('../server/server');

let server;
let baseUrl;

test.before(async () => {
  const result = await startServer(0);
  server = result.server;
  baseUrl = `http://127.0.0.1:${result.port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

test('POST /api/locations stores a selected location', async () => {
  const response = await fetch(`${baseUrl}/api/locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Central Park', latitude: 40.7829, longitude: -73.9654 })
  });

  assert.equal(response.status, 201);
  const payload = await response.json();
  assert.equal(payload.name, 'Central Park');
  assert.equal(payload.latitude, 40.7829);
  assert.equal(payload.longitude, -73.9654);
});

test('GET /api/locations returns saved locations', async () => {
  const response = await fetch(`${baseUrl}/api/locations`);
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.ok(Array.isArray(payload));
  assert.ok(payload.length >= 1);
});
