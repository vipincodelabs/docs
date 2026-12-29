import { z } from "zod";
import { emailSchema } from "./field-schemas";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(100),
  email: emailSchema,
  city: z.string().trim().min(1, "Enter your city.").max(100),
  // This example accepts several countries. Validate country-specific formats
  // only when your product explicitly collects a country.
  postalCode: z.string().trim().min(3, "Enter a postal code (3+ characters).").max(20),
  accepted: z.boolean().refine(value => value, "Accept the terms to continue."),
});
export type SignupInput = z.input<typeof signupSchema>;
export type SignupValues = z.output<typeof signupSchema>;
export type SignupName = keyof SignupInput;
export const signupFields = ["name", "email", "city", "postalCode", "accepted"] as const;
export const steps: { title: string; fields: SignupName[] }[] = [
  { title: "Account", fields: ["name", "email"] },
  { title: "Address", fields: ["city", "postalCode"] },
  { title: "Review", fields: ["accepted"] },
];
export const signupDefaults: SignupInput = { name: "", email: "", city: "", postalCode: "", accepted: false };
export const signupResponseSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), accountId: z.string().min(1) }),
  z.object({ ok: z.literal(false), message: z.string(),
    fieldErrors: z.object({ name: z.string().optional(), email: z.string().optional(), city: z.string().optional(),
      postalCode: z.string().optional(), accepted: z.string().optional() }).optional() }),
]);
export type SignupResponse = z.output<typeof signupResponseSchema>;
