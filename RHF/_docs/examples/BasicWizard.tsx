import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { basicWizardSchema } from "./basic-wizard-schema";
import { useState } from "react";
import { useForm } from "react-hook-form";

type Values = z.input<typeof basicWizardSchema>;

export default function BasicWizard() {
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit } = useForm<Values>({
    resolver: zodResolver(basicWizardSchema),
    defaultValues: { name: "", city: "" }, shouldUnregister: false,
  });
  return (
    <form onSubmit={event => {
      if (step === 0) { event.preventDefault(); setStep(1); return; }
      void handleSubmit(() => setSaved(true))(event);
    }}>
      <p role="status">Step {step + 1} of 2</p>
      <fieldset hidden={step !== 0}>
        <legend>Your name</legend>
        <label htmlFor="wizard-name">Name</label>
        <input id="wizard-name" {...register("name")} />
      </fieldset>
      <fieldset hidden={step !== 1}>
        <legend>Your location</legend>
        <label htmlFor="wizard-city">City</label>
        <input id="wizard-city" {...register("city")} />
      </fieldset>
      {step > 0 && <button type="button" onClick={() => setStep(0)}>Back</button>}
      {step === 0 ? <button type="button" onClick={() => setStep(1)}>Next</button>
        : <button type="submit">Finish</button>}
      {saved && <p role="status">Demo complete. Your answers stayed in one form.</p>}
    </form>
  );
}
