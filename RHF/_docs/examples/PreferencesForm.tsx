import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { preferencesSchema } from "./preferences-schema";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { RhfInput } from "@/components/forms/RhfInput";
import { RhfSelect } from "@/components/forms/RhfSelect";

type Preferences = z.input<typeof preferencesSchema>;

export default function PreferencesForm() {
  const { control, handleSubmit, formState: { isSubmitting } } = useForm<Preferences>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: { email: "", language: "" }, mode: "onBlur",
  });
  return (
    <form noValidate className="space-y-6" onSubmit={handleSubmit(values => alert(
      `Language: ${values.language}`
    ))}>
      <RhfInput control={control} name="email" label="Email" type="email"
        description="We will send account updates here." />
      <RhfSelect control={control} name="language" label="Language"
        options={[{ value: "en", label: "English" }, { value: "hi", label: "Hindi" }]} />
      <Button type="submit" disabled={isSubmitting}>Save preferences</Button>
    </form>
  );
}
