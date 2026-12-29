import { signupFields, signupSchema, type SignupName, type SignupValues } from "./signup-schema";

type Dependencies = {
  // Apply your deployment's rate limiting and abuse/origin policy.
  allowRequest: (request: Request) => Promise<boolean>;
  // Use a unique constraint in storage; a pre-check alone has a race.
  createAccount: (values: SignupValues) => Promise<
    { ok: true; accountId: string } | { ok: false; reason: "email-taken" }
  >;
};
const json = (body: unknown, status: number) => Response.json(body, {
  status, headers: { "Cache-Control": "no-store" },
});
export function createSignupHandler({ allowRequest, createAccount }: Dependencies) {
  return async function POST(request: Request): Promise<Response> {
    try {
      if (!await allowRequest(request)) return json({ ok: false, message: "Too many requests. Try again later." }, 429);
    } catch { return json({ ok: false, message: "Service unavailable. Please try again." }, 503); }
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return json({ ok: false, message: "Send a JSON request." }, 415);
    }
    const reader = request.body?.getReader();
    if (!reader) return json({ ok: false, message: "Send a request body." }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > 16_384) { await reader.cancel(); return json({ ok: false, message: "Request is too large." }, 413); }
        chunks.push(chunk.value);
      }
    } catch { return json({ ok: false, message: "Could not read the request." }, 400); }
    finally { reader.releaseLock(); }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    let payload: unknown;
    try { payload = JSON.parse(new TextDecoder().decode(bytes)); }
    catch { return json({ ok: false, message: "Invalid JSON." }, 400); }
    const parsed = signupSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<SignupName, string>> = {};
      for (const issue of parsed.error.issues) {
        const name = issue.path[0];
        if (typeof name === "string" && signupFields.some(field => field === name)) {
          fieldErrors[name as SignupName] ??= issue.message;
        }
      }
      return json({ ok: false, message: "Please check your answers.", fieldErrors }, 422);
    }
    try {
      const result = await createAccount(parsed.data);
      if (!result.ok) return json({ ok: false, message: "Please check your email.",
        fieldErrors: { email: "This email is already used." } }, 422);
      return json({ ok: true, accountId: result.accountId }, 201);
    } catch {
      // Log a request ID server-side. Never send raw exception details.
      return json({ ok: false, message: "Could not create the account. Please try again." }, 500);
    }
  };
}
