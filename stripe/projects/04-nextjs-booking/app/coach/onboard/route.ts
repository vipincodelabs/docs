import { redirect } from 'next/navigation';
import { createOnboardingUrl } from '@/lib/connect';
import { readDb } from '@/lib/db';

// Makes a new onboarding link and sends the coach to it.
// Demo only: a real app must check that this coach is the logged-in user.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  const coach = readDb().coaches[id];
  if (!coach) return new Response('Coach not found', { status: 404 });

  redirect(await createOnboardingUrl(coach));
}
