import { useId } from "react";
import type { z } from "zod";
import { reusableSchema } from "./reusable-schema";
import { useFormContext, useFormState, type FieldPath } from "react-hook-form";

export type AccountValues = z.input<typeof reusableSchema>;

export function AccountTextField({ name, label }: {
  name: FieldPath<AccountValues>; label: string;
}) {
  const id = useId();
  const { register, control, getFieldState } = useFormContext<AccountValues>();
  const state = useFormState({ control, name, exact: true });
  const { error } = getFieldState(name, state);
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...register(name)}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p id={`${id}-error`} role="alert">{error.message}</p>}
    </div>
  );
}
