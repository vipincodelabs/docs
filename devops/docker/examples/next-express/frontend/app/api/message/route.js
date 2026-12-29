export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  // This value is read on the server at request time; it is never sent to browser code.
  const base = process.env.API_URL || 'http://127.0.0.1:4000';
  try {
    const response = await fetch(`${base}/api/message`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error(`Backend returned HTTP ${response.status}`);
    return Response.json(await response.json());
  } catch (error) {
    console.error('Backend request failed:', error.message);
    return Response.json({ error: 'Backend is unavailable. Check the backend service and API_URL.' }, { status: 502 });
  }
}
