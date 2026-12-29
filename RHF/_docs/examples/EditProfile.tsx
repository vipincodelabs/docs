import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema } from "./profile-schema";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { SaveResult } from "./profile-response-schema";
export type { SaveResult } from "./profile-response-schema";

export type Profile = z.input<typeof profileSchema>;

export default function EditProfile({ profile, saveProfile }: {
  profile: Profile;
  saveProfile: (values: Profile) => Promise<SaveResult>;
}) {
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, reset, setError, clearErrors,
    formState: { errors, isSubmitting, isDirty } } = useForm<Profile>({
    resolver: zodResolver(profileSchema), defaultValues: profile });

  return (
    <form noValidate onSubmit={handleSubmit(async values => {
      setSaved(false); clearErrors("root.server");
      try {
        const result = await saveProfile(values);
        if (!result.ok) {
          let first: keyof Profile | undefined;
          for (const name of ["name", "email"] as const) {
            const message = result.fieldErrors?.[name];
            if (message) {
              setError(name, { type: "server", message }, { shouldFocus: !first });
              first ??= name;
            }
          }
          setError("root.server", { type: "server", message: result.message ?? "Please check your answers." });
          return;
        }
        reset(result.profile);
        setSaved(true);
      } catch {
        setError("root.server", { type: "server", message: "Could not reach the server. Try again." });
      }
    })}>
      <label htmlFor="profile-name">Name</label>
      <input id="profile-name" readOnly={isSubmitting}
        {...register("name")}
        aria-invalid={!!errors.name} aria-describedby={errors.name ? "profile-name-error" : undefined} />
      {errors.name && <p id="profile-name-error" role="alert">{errors.name.message}</p>}
      <label htmlFor="profile-email">Email</label>
      <input id="profile-email" type="email" readOnly={isSubmitting}
        {...register("email")} aria-invalid={!!errors.email}
        aria-describedby={errors.email ? "profile-email-error" : undefined} />
      {errors.email && <p id="profile-email-error" role="alert">{errors.email.message}</p>}
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save"}</button>
      <p>{isDirty ? "Unsaved changes" : "Matches saved data"}</p>
      {saved && <p role="status">Profile saved.</p>}
    </form>
  );
}
