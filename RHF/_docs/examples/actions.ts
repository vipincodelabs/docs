"use server";

import type { ProfileActionState, ProfileInput } from "./action-types";
import { profileActionSchema } from "./profile-action-schema";

export async function checkProfile(
  _previous: ProfileActionState,
  input: ProfileInput,
): Promise<ProfileActionState> {
  // Runtime check: browser payloads can be forged despite TypeScript types.
  const parsed = profileActionSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", fieldErrors: { name: parsed.error.issues[0]?.message ?? "Check your name." } };
  }
  // Validation-only demo. No database mutation happens here.
  // For a real save: authenticate, authorize the target record, then persist.
  return { status: "success", message: `Server checked the name: ${parsed.data.name}. Nothing was saved.` };
}
