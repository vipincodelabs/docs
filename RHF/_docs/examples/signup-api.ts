import { signupResponseSchema, type SignupResponse, type SignupValues } from "./signup-schema";

export async function postSignup(values: SignupValues, signal?: AbortSignal): Promise<SignupResponse> {
  const response = await fetch("/api/signup", {
    method: "POST", signal,
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(values),
  });
  const result = signupResponseSchema.safeParse(await response.json().catch(() => null));
  if (!result.success) throw new Error("The server returned an unexpected response. Please try again.");
  if (response.ok && result.data.ok) return result.data;
  if (response.status === 422 && !result.data.ok) return result.data;
  throw new Error("Could not create the account. Please try again.");
}
