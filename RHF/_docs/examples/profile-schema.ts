import { z } from "zod";
import { nameSchema, emailSchema } from "./field-schemas";
export const profileSchema = z.object({ name: nameSchema, email: emailSchema });
