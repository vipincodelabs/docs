// A tiny "database" in one JSON file, so you can open it and see what happened.
// In a real app, use Postgres, MySQL or MongoDB instead.
import fs from 'node:fs';

const FILE = 'db.json';

function load() {
  if (!fs.existsSync(FILE)) return { orders: {}, events: {} };
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export function saveOrder(order) {
  const data = load();
  data.orders[order.id] = order;
  save(data);
}

export function getOrder(id) {
  return load().orders[id];
}

export function findOrder(test) {
  return Object.values(load().orders).find(test);
}

// We remember the id of each webhook event we finished.
export function isEventDone(eventId) {
  return Boolean(load().events[eventId]);
}

export function markEventDone(eventId) {
  const data = load();
  data.events[eventId] = new Date().toISOString();
  save(data);
}
