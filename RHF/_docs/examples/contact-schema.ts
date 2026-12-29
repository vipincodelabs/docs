import { z } from "zod";
import { emailSchema } from "./field-schemas";
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: emailSchema,
  message: z.string().trim().min(10, "Use at least 10 characters.")
    .max(5000, "Use 5,000 characters or fewer."),
});
