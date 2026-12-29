import { z } from "zod";
export const budgetTextSchema = z.string().trim()
  .refine(value => value === "" || /^(?:\d+)(?:\.\d{1,2})?$/.test(value),
    "Use a positive budget with up to 2 decimal places.")
  .transform(value => value === "" ? null : Number(value))
  .pipe(z.number().finite().min(0).max(1_000_000_000).nullable());
export const conditionalSchema = z.discriminatedUnion("accountType", [
  z.object({ accountType: z.literal("personal"), budget: budgetTextSchema }),
  z.object({ accountType: z.literal("business"),
    company: z.string().trim().min(1, "Enter the company name.").max(200), budget: budgetTextSchema }),
]);
