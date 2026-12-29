import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactsSchema } from "./contacts-schema";
import { useFieldArray, useForm } from "react-hook-form";

type Values = z.input<typeof contactsSchema>;

export default function ContactsForm() {
  const { control, register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(contactsSchema),
    defaultValues: { contacts: [{ name: "", email: "" }] },
  });
  const { fields, append, remove, move } = useFieldArray({
    control, name: "contacts",

  });
  return (
    <form noValidate onSubmit={handleSubmit(values => alert(`Contacts: ${values.contacts.length}`))}>
      {fields.map((row, index) => (
        <fieldset key={row.id}>
          <legend>Contact {index + 1}</legend>
          <label htmlFor={`name-${row.id}`}>Name</label>
          <input id={`name-${row.id}`} {...register(`contacts.${index}.name`)} aria-invalid={!!errors.contacts?.[index]?.name}
            aria-describedby={errors.contacts?.[index]?.name ? `name-error-${row.id}` : undefined} />
          {errors.contacts?.[index]?.name && <p id={`name-error-${row.id}`} role="alert">{errors.contacts[index]?.name?.message}</p>}

          <label htmlFor={`email-${row.id}`}>Email</label>
          <input id={`email-${row.id}`} type="email"
            {...register(`contacts.${index}.email`)} aria-invalid={!!errors.contacts?.[index]?.email}
            aria-describedby={errors.contacts?.[index]?.email ? `email-error-${row.id}` : undefined} />
          {errors.contacts?.[index]?.email && <p id={`email-error-${row.id}`} role="alert">{errors.contacts[index]?.email?.message}</p>}
          <button type="button" onClick={() => remove(index)}>Remove contact {index + 1}</button>
          <button type="button" disabled={index === 0}
            onClick={() => move(index, index - 1)}>Move up</button>
        </fieldset>
      ))}
      {(errors.contacts?.root?.message ?? errors.contacts?.message) &&
        <p role="alert">{errors.contacts?.root?.message ?? errors.contacts?.message}</p>}
      <button type="button" onClick={() => append({ name: "", email: "" })}>Add contact</button>
      <button type="submit">Save contacts</button>
    </form>
  );
}
