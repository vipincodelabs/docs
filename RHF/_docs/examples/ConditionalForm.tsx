import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { conditionalSchema } from "./conditional-schema";

type Input = z.input<typeof conditionalSchema>;
type Output = z.output<typeof conditionalSchema>;
export default function ConditionalForm() {
  const { control, register, handleSubmit, getFieldState, formState } = useForm<Input, unknown, Output>({
    resolver: zodResolver(conditionalSchema), defaultValues: { accountType: "personal", budget: "" },
  });
  const accountType = useWatch({ control, name: "accountType" });
  const companyError = getFieldState("company", formState).error;
  return <form noValidate onSubmit={handleSubmit(values => alert(JSON.stringify(values)))}>
    <label htmlFor="account-type">Account type</label>
    <select id="account-type" {...register("accountType")}>
      <option value="personal">Personal</option><option value="business">Business</option>
    </select>
    {accountType === "business" && <div>
      <label htmlFor="company">Company</label>
      <input id="company" {...register("company", { shouldUnregister: true })}
        aria-invalid={!!companyError} aria-describedby={companyError ? "company-error" : undefined} />
      {companyError && <p id="company-error" role="alert">{companyError.message}</p>}
    </div>}
    <label htmlFor="budget">Optional budget</label>
    <input id="budget" inputMode="decimal" {...register("budget")}
      aria-invalid={!!formState.errors.budget} aria-describedby={formState.errors.budget ? "budget-error" : undefined} />
    {formState.errors.budget && <p id="budget-error" role="alert">{formState.errors.budget.message}</p>}
    <button type="submit">Inspect data</button>
  </form>;
}
