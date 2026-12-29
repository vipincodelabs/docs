import { z } from "zod";
import { profileSchema } from "./profile-schema";
export const profileSaveResponseSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), profile: profileSchema }),
  z.object({ ok: z.literal(false), message: z.string().optional(),
    fieldErrors: z.object({ name: z.string().optional(), email: z.string().optional() }).optional() }),
]);
export type SaveResult = z.output<typeof profileSaveResponseSchema>;
