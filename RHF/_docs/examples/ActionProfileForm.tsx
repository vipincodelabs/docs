"use client";

import { startTransition, useActionState, useMemo } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileActionSchema } from "./profile-action-schema";
import { checkProfile } from "./actions";
import type { ProfileActionState, ProfileInput } from "./action-types";

const initial: ProfileActionState = { status: "idle" };

export default function ActionProfileForm() {
  const [state, dispatch, pending] = useActionState(checkProfile, initial);
  const serverErrors = useMemo<FieldErrors<ProfileInput> | undefined>(() => {
    const message = state.fieldErrors?.name;
    return message ? { name: { type: "server", message } } : undefined;
  }, [state]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileInput>({
    resolver: zodResolver(profileActionSchema), defaultValues: { name: "" }, errors: serverErrors,
  });
  return (
    <form noValidate onSubmit={handleSubmit(values => {
      startTransition(() => dispatch(values));
    })}>
      <label htmlFor="action-name">Name</label>
      <input id="action-name" readOnly={pending} {...register("name")} aria-invalid={!!errors.name}
        aria-describedby={errors.name ? "action-name-error" : undefined} />
      {errors.name && <p id="action-name-error" role="alert">{errors.name.message}</p>}
      {state.status === "error" && state.message && <p role="alert">{state.message}</p>}
      {state.status === "success" && <p role="status">{state.message}</p>}
      <button type="submit" disabled={pending || isSubmitting}>{pending ? "Checking…" : "Check on server"}</button>
    </form>
  );
}
