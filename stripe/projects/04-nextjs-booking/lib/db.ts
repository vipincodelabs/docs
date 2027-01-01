// A tiny JSON file "database". Use a real database in a real app.
import 'server-only';
import fs from 'node:fs';

export type Coach = {
  id: string;
  name: string;
  email: string;
  price: number; // in cents
  accountId: string; // acct_...
  ready: boolean; // can this coach take card payments?
};
export type Booking = { id: string; coachId: string; status: 'pending' | 'paid' };

type Data = { coaches: Record<string, Coach>; bookings: Record<string, Booking> };
const FILE = 'db.json';

export function readDb(): Data {
  if (!fs.existsSync(FILE)) return { coaches: {}, bookings: {} };
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

function change(edit: (data: Data) => void) {
  const data = readDb();
  edit(data);
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export const saveCoach = (coach: Coach) => change((d) => { d.coaches[coach.id] = coach; });
export const saveBooking = (b: Booking) => change((d) => { d.bookings[b.id] = b; });
