const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('./server');

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => {
  server.close();
});

test('1. Filter Heritage attractions in Mathura City', async () => {
  const res = await fetch(`${baseUrl}/api/places?area=Mathura%20City&category=Heritage&lat=27.604&lng=77.593`);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.ok(data.count >= 2);
  assert.ok(data.places.every((p) => p.area === 'Mathura City' && p.category === 'Heritage'));
});

test('2. Smart Day Planner flags midday temple recess & returns swap', async () => {
  const res = await fetch(`${baseUrl}/api/planner/day`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ start_lat: 27.604, start_lng: 77.593, start_time: '10:00:00', available_hours: 4, max_distance_km: 25 })
  });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.conflict_detected, true);
  assert.ok(data.swap_suggestion && data.swap_suggestion.recommendation_place_id);
});

test('3. Visitor Profile Matcher — 3-hour budget GLA student plan', async () => {
  const res = await fetch(`${baseUrl}/api/planner/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'GLA Student', groupSize: 3, durationHours: 3, mustMiddayOpen: true })
  });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.ok(data.total_stops >= 1);
  assert.ok(data.est_group_cost >= 0);
});

test('4. Visitor Profile Matcher — Elderly visitors with no-steps & wheelchair requirement', async () => {
  const res = await fetch(`${baseUrl}/api/planner/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'Elderly Group', groupSize: 2, durationHours: 4, avoidSteps: true, wheelchairOnly: true })
  });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.ok(data.total_stops >= 1);
});

test('5. Visitor Profile Matcher — Empty result returns helpful message cleanly', async () => {
  const res = await fetch(`${baseUrl}/api/planner/match`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region: 'Near GLA / Chaumuhan', gemsOnly: true })
  });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.total_stops, 0);
  assert.match(data.message, /No places matched/i);
});

test('6. Tour Package Booking returns Confirmation Slip with Booking Ref & TXN ID', async () => {
  const res = await fetch(`${baseUrl}/api/packages/book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      package_id: 1,
      client_name: 'Sakshi Kumari',
      phone: '+91-9876543210',
      email: 'sakshi@gla.ac.in',
      tour_date: '2026-12-20',
      visitors: 2,
      payment_mode: 'UPI'
    })
  });
  const data = await res.json();
  assert.equal(res.status, 201);
  assert.equal(data.confirmation_slip.total_amount, 2400);
  assert.match(data.confirmation_slip.booking_ref, /^BD-/);
});

test('7. Suggestion validation rejects incomplete payloads', async () => {
  const res = await fetch(`${baseUrl}/api/suggestions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ place_name: 'A' })
  });
  assert.equal(res.status, 400);
});
