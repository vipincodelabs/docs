import { z } from "zod";
import { nameSchema, emailSchema } from "./field-schemas";
export const contactRowSchema = z.object({ name: nameSchema, email: emailSchema });
export const contactsSchema = z.object({ contacts: z.array(contactRowSchema)
  .min(1, "Add at least one contact.").max(20, "Use no more than 20 contacts.") });
