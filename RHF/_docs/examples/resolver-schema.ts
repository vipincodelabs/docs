import { z } from "zod";
import { emailSchema } from "./field-schemas";
export const ageTextSchema = z.string().trim().min(1, "Enter your age.")
  .regex(/^\d+$/, "Use a whole-number age.").transform(Number)
  .pipe(z.number().int().min(18, "You must be at least 18.").max(130));
export const resolverSchema = z.object({ email: emailSchema, age: ageTextSchema,
  address: z.object({ city: z.string().trim().min(1, "Enter a city.") }) });
