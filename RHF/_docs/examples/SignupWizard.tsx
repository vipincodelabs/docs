import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { postSignup } from "./signup-api";
import { signupDefaults, signupFields, signupSchema, steps,
  type SignupInput, type SignupName, type SignupResponse, type SignupValues } from "./signup-schema";

export default function SignupWizard({ submitSignup = postSignup }: {
  submitSignup?: (values: SignupValues) => Promise<SignupResponse>;
}) {
  const [step, setStep] = useState(0);
  const [checking, setChecking] = useState(false);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ name: SignupName } | null>(null);
  const busy = useRef(false);
  const { register, control, trigger, handleSubmit, setFocus, setError, clearErrors, reset,
    formState: { errors, isSubmitting } } = useForm<SignupInput, unknown, SignupValues>({
    resolver: zodResolver(signupSchema), defaultValues: signupDefaults,
    mode: "onBlur", shouldUnregister: false, shouldFocusError: false,
  });
  const preview = useWatch({ control });
  const lastStep = steps.length - 1;
  const locked = checking || isSubmitting;
  useEffect(() => { if (focusRequest) setFocus(focusRequest.name); }, [focusRequest, setFocus]);
  function goTo(next: number, name: SignupName = steps[next].fields[0]) {
    setStep(next); setFocusRequest({ name });
  }
  function showFirstError(fieldErrors: FieldErrors<SignupInput>) {
    for (let index = 0; index < steps.length; index++) {
      const name = steps[index].fields.find(field => fieldErrors[field]);
      if (name) { goTo(index, name); return; }
    }
  }
  async function next() {
    if (busy.current) return;
    busy.current = true; setChecking(true); setAccountId(null);
    try { if (await trigger(steps[step].fields, { shouldFocus: true })) goTo(step + 1); }
    finally { busy.current = false; setChecking(false); }
  }
  async function save(values: SignupValues) {
    clearErrors("root.server"); setAccountId(null);
    try {
      const result = await submitSignup(values);
      if (!result.ok) {
        const mapped: FieldErrors<SignupInput> = {};
        for (const name of signupFields) {
          const message = result.fieldErrors?.[name];
          if (message) { mapped[name] = { type: "server", message }; setError(name, mapped[name]!); }
        }
        setError("root.server", { type: "server", message: result.message });
        showFirstError(mapped); return;
      }
      setAccountId(result.accountId);
    } catch { setError("root.server", { type: "server", message: "Could not save. Please try again." }); }
  }
  function feedback(name: SignupName) {
    return errors[name] ? <p id={`${name}-error`} role="alert">{errors[name]?.message}</p> : null;
  }
  function a11y(name: SignupName) {
    return { "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `${name}-error` : undefined };
  }
  if (accountId) return <section aria-label="Signup complete">
    <p role="status">Account created.</p>
    <button type="button" onClick={() => { reset(signupDefaults); setAccountId(null); goTo(0); }}>Start again</button>
  </section>;
  return <form noValidate onSubmit={async event => {
    event.preventDefault();
    if (step !== lastStep) { await next(); return; }
    if (busy.current) return;
    busy.current = true;
    try { await handleSubmit(save, showFirstError)(event); }
    finally { busy.current = false; }
  }}>
    <p role="status">Step {step + 1} of {steps.length}: {steps[step].title}</p>
    <ol aria-label="Form progress">{steps.map((item, index) => <li key={item.title}
      aria-current={step === index ? "step" : undefined}>{item.title}</li>)}</ol>
    {step === 0 && <fieldset>
      <legend>Account details</legend>
      <label htmlFor="name">Full name</label>
      <input id="name" autoComplete="name" readOnly={locked} {...a11y("name")} {...register("name")} />
      {feedback("name")}
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" readOnly={locked} {...a11y("email")} {...register("email")} />
      {feedback("email")}
    </fieldset>}
    {step === 1 && <fieldset>
      <legend>Address</legend>
      <label htmlFor="city">City</label>
      <input id="city" autoComplete="address-level2" readOnly={locked} {...a11y("city")} {...register("city")} />
      {feedback("city")}
      <label htmlFor="postalCode">Postal code</label>
      <input id="postalCode" autoComplete="postal-code" readOnly={locked} {...a11y("postalCode")} {...register("postalCode")} />
      {feedback("postalCode")}
    </fieldset>}
    {step === 2 && <fieldset>
      <legend>Review and agree</legend>
      <dl><dt>Name</dt><dd>{preview.name}</dd><dt>Email</dt><dd>{preview.email}</dd>
        <dt>Address</dt><dd>{preview.city}, {preview.postalCode}</dd></dl>
      <label htmlFor="accepted">
        <input id="accepted" type="checkbox" {...a11y("accepted")} {...register("accepted")}
          aria-disabled={locked} onClick={event => { if (locked) event.preventDefault(); }} />
        I accept the terms
      </label>{feedback("accepted")}
    </fieldset>}
    {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
    {step > 0 && <button type="button" disabled={locked} onClick={() => goTo(step - 1)}>Back</button>}
    {step < lastStep ? <button type="button" disabled={locked} onClick={() => void next()}>
      {checking ? "Checking…" : "Next"}
    </button> : <button type="submit" disabled={locked}>{isSubmitting ? "Creating account…" : "Create account"}</button>}
  </form>;
}
