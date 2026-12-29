import { z } from "zod";
// Chapter 12 isolates navigation. Chapter 13 adds the full constraints.
export const basicWizardSchema = z.object({ name: z.string(), city: z.string() });
