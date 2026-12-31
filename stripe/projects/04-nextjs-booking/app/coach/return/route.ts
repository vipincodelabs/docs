import { redirect } from 'next/navigation';
import { refreshCoach } from '@/lib/connect';
import { readDb } from '@/lib/db';

// The coach came back from Stripe. Maybe the form is done, maybe not.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  const coach = readDb().coaches[id];
  if (!coach) return new Response('Coach not found', { status: 404 });

  await refreshCoach(coach);
  redirect('/');
}
