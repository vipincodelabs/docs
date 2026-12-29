import { zodResolver } from "@hookform/resolvers/zod";
import { testableSchema } from "./testable-schema";
import { useState } from "react";
import { useForm } from "react-hook-form";

export default function TestableForm({ save }: { save: (values: { name: string }) => Promise<void> }) {
  const [done, setDone] = useState(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(testableSchema),
    defaultValues: { name: "" },
  });
  return (
    <form noValidate onSubmit={handleSubmit(async values => {
      setDone(false);
      try { await save(values); setDone(true); }
      catch { setError("root.server", { message: "Could not save. Try again." }); }
    })}>
      <label htmlFor="test-name">Name</label>
      <input id="test-name" {...register("name")}
        aria-invalid={!!errors.name} aria-describedby={errors.name ? "test-name-error" : undefined} />
      {errors.name && <p id="test-name-error" role="alert">{errors.name.message}</p>}
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save"}</button>
      {done && <p role="status">Saved.</p>}
    </form>
  );
}
