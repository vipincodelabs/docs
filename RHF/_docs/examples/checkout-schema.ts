import { z } from "zod";
import { addressSchema } from "./field-schemas";
export const checkoutSchema = z.object({ shipping: addressSchema, billing: addressSchema });
