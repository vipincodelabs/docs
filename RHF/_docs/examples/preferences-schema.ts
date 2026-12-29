import { z } from "zod";
import { emailSchema } from "./field-schemas";
export const preferencesSchema = z.object({ email: emailSchema,
  // Permit an empty UI default while restricting accepted submit values.
  language: z.string().refine(value => ["en", "hi"].includes(value), "Choose a language.") });
