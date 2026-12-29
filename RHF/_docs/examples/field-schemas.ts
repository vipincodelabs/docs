import { z } from "zod";
export const emailSchema = z.string().trim().min(1, "Enter your email.").max(254, "Use 254 characters or fewer.")
  .pipe(z.email("Enter a valid email."));
export const nameSchema = z.string().trim().min(1, "Enter a name.").max(100, "Use 100 characters or fewer.");
export const addressSchema = z.object({
  city: z.string().trim().min(1, "Enter a city.").max(100),
  postalCode: z.string().trim().min(1, "Enter a postal code.").max(20),
});
