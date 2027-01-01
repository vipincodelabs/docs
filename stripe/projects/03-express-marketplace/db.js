// A tiny JSON file "database". Use a real database in a real app.
import fs from 'node:fs';

const FILE = 'db.json';

function load() {
  if (!fs.existsSync(FILE)) return { sellers: {}, orders: {}, events: {} };
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

// table is "sellers", "orders" or "events"
export const get = (table, id) => load()[table][id];
export const all = (table) => Object.values(load()[table]);

// Adds a row, or updates it if it is already there.
export function put(table, row) {
  const data = load();
  data[table][row.id] = { ...data[table][row.id], ...row };
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}
