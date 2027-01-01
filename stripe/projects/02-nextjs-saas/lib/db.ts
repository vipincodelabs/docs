// A tiny JSON file "database". Use a real database in a real app.
import 'server-only';
import fs from 'node:fs';

export type User = {
  id: string;
  email: string;
  stripeCustomerId?: string; // cus_...
  status?: string; // active, past_due, canceled...
  periodEnd?: number; // when the paid time ends (seconds)
  endsAt?: number | null; // set if the user cancelled
};

const FILE = 'db.json';

function load(): Record<string, User> {
  if (!fs.existsSync(FILE)) {
    return { user_1: { id: 'user_1', email: 'demo@example.com' } };
  }
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

// Demo only: one fixed user. In a real app, read the user from your login
// session (Auth.js, Clerk, Better Auth...).
export function getCurrentUser(): User {
  return load().user_1;
}

export function findUserByCustomer(customerId: string) {
  return Object.values(load()).find((u) => u.stripeCustomerId === customerId);
}

export function updateUser(id: string, changes: Partial<User>) {
  const users = load();
  users[id] = { ...users[id], ...changes };
  fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
}

export function isPro(user: User) {
  return user.status === 'active' || user.status === 'trialing';
}
