import { z } from "zod";
const passwordFields = z.object({
  password: z.string().min(8, "Use at least 8 characters.").max(128),
  confirmPassword: z.string().min(1, "Repeat your password."),
});
export const validationSchema = passwordFields.extend({
  age: z.number({ error: "Enter a whole number." }).int("Enter a whole number.")
    .min(18, "You must be at least 18.").max(130, "Use an age of 130 or less."),
}).refine(values => values.password === values.confirmPassword, {
  error: "Passwords must match.", path: ["confirmPassword"],
  when: payload => passwordFields.safeParse(payload.value).success,
});
