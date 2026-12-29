export const dynamic = 'force-dynamic';

export function GET() {
  // This is a frontend liveness check. /api/message checks the whole request path.
  return Response.json({ status: 'ok', service: 'nextjs' });
}
