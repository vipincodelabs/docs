import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { settingsSchema } from "./settings-schema";
import { useForm, useFormState, type Control } from "react-hook-form";

type Values = z.input<typeof settingsSchema>;

function SaveButton({ control }: { control: Control<Values> }) {
  const { isDirty, isSubmitting } = useFormState({ control });
  return (
    <button type="submit" disabled={!isDirty || isSubmitting}>
      {isSubmitting ? "Saving…" : isDirty ? "Save changes" : "No changes"}
    </button>
  );
}

export default function SettingsForm() {
  const { control, register, handleSubmit, resetDefaultValues, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { displayName: "Sam" },
  });
  return (
    <form noValidate onSubmit={handleSubmit(async values => {
      // Demo delay only. A real persistence call must succeed before advancing the baseline.
      await new Promise<void>(resolve => setTimeout(resolve, 500));
      resetDefaultValues(values); // Preserve edits made while waiting.
    })}>
      <label htmlFor="displayName">Display name</label>
      <input id="displayName" {...register("displayName")}
        aria-invalid={!!errors.displayName}
        aria-describedby={errors.displayName ? "display-error" : undefined} />
      {errors.displayName && <p id="display-error" role="alert">{errors.displayName.message}</p>}
      <SaveButton control={control} />
    </form>
  );
}
