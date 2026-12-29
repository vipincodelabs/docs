import { z } from "zod";
import { addressSchema } from "./field-schemas";
export const shippingSchema = z.object({ address: addressSchema });
