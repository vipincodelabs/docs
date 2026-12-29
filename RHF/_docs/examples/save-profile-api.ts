import type { z } from "zod";
import { profileSchema } from "./profile-schema";
import { profileSaveResponseSchema, type SaveResult } from "./profile-response-schema";
// The backend identifies the current user, authorizes the edit, validates the
// request, and returns 2xx with the saved profile or 422 with field errors.
export async function saveProfileToServer(values: z.output<typeof profileSchema>): Promise<SaveResult> {
  const response = await fetch("/api/profile", { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
  const parsed = profileSaveResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success || (response.ok !== parsed.data.ok) || (!response.ok && response.status !== 422)) {
    throw new Error("Could not save the profile.");
  }
  return parsed.data;
}
