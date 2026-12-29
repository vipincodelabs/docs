import { z } from "zod";
export const settingsSchema = z.object({ displayName: z.string().trim().min(1, "Enter a display name.").max(100) });
