import { readDb } from '@/lib/db';
import { bookCoach, joinAsCoach } from './actions';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const { coaches, bookings } = readDb();

  return (
    <main>
      <h1>Book a coach</h1>

      {Object.values(coaches).map((coach) => (
        <div className="card" key={coach.id}>
          <h2>{coach.name}: ${(coach.price / 100).toFixed(2)}</h2>
          {coach.ready ? (
            <form action={bookCoach.bind(null, coach.id)}>
              <button>Book 1 hour</button>
            </form>
          ) : (
            <a href={`/coach/onboard?id=${coach.id}`}>Finish coach setup</a>
          )}
        </div>
      ))}

      <h2>Bookings</h2>
      <ul>
        {Object.values(bookings).map((booking) => (
          <li key={booking.id}>
            {coaches[booking.coachId]?.name}: {booking.status}
          </li>
        ))}
      </ul>

      <h2>Become a coach</h2>
      <form action={joinAsCoach}>
        <label>Name <input name="name" required /></label>
        <label>Email <input name="email" type="email" required /></label>
        <label>Price per hour in dollars <input name="price" type="number" min="5" required /></label>
        <button>Join</button>
      </form>
    </main>
  );
}
