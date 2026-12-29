import { z } from "zod";
export const externalSchema = z.object({ title: z.string().trim().min(1, "Enter a title.").max(200) });
