import { z } from "zod";

export const optionalText = z.string().optional(); // string or undefined
export const nullableText = z.string().nullable(); // string or null
export const nonEmptyText = z.string().trim().min(1, "Enter a value.");

// A browser starts with a blank string. Normalize it deliberately.
export const optionalWebsite = z.union([z.url("Enter a valid URL."), z.literal("")])
  .transform(value => value === "" ? undefined : value);

export const preferences = z.object({ website: optionalWebsite, updates: z.boolean() });
export type PreferencesInput = z.input<typeof preferences>;
export type PreferencesOutput = z.output<typeof preferences>;

// safeParse never throws for ordinary validation failure. Inspect success first.
export const parsed = preferences.safeParse({ website: "", updates: false });
// parsed.success === true; parsed.data is { website: undefined, updates: false }.
