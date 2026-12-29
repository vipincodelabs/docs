import { z } from "zod";
import { emailSchema } from "./field-schemas";
export const reusableSchema = z.object({ email: emailSchema,
  profile: z.object({ firstName: z.string().trim().min(1, "Enter your first name.").max(100) }) });
