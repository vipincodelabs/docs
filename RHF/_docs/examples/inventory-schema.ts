import { z } from "zod";
export const inventorySchema = z.object({ items: z.array(z.object({
  sku: z.string().min(1),
  quantity: z.number({ error: "Use a whole number of 0 or more." })
    .int("Use a whole number of 0 or more.").min(0, "Use a whole number of 0 or more.").max(1_000_000),
})).min(1).max(10_000) });
