import { z } from "zod";
import { nameSchema } from "./field-schemas";
export const testableSchema = z.object({ name: nameSchema });
