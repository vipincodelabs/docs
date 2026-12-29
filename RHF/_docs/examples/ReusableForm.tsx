import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { reusableSchema } from "./reusable-schema";
import { useForm } from "react-hook-form";
import { TextField } from "./TextField";

type Values = z.input<typeof reusableSchema>;

export default function ReusableForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(reusableSchema),
    defaultValues: { email: "", profile: { firstName: "" } },
  });
  return (
    <form noValidate onSubmit={handleSubmit(values => alert(values.profile.firstName))}>
      <TextField name="email" label="Email" type="email" register={register}
        error={errors.email?.message} />
      <TextField name="profile.firstName" label="First name" register={register}
        error={errors.profile?.firstName?.message} />
      <button type="submit">Save</button>
    </form>
  );
}
