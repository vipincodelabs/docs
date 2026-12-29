import { z } from "zod";
export const orderSchema = z.object({
  quantity: z.number({ error: "Enter a quantity." }).int().min(1, "Use at least 1.").max(100),
  gift: z.boolean(),
});
