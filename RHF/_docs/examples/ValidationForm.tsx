import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { validationSchema } from "./validation-schema";
import { useForm } from "react-hook-form";

type Values = z.input<typeof validationSchema>;

export default function ValidationForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(validationSchema),
    defaultValues: { password: "", confirmPassword: "", age: 18 },
    mode: "onBlur",
  });
  return (
    <form noValidate onSubmit={handleSubmit(() => alert("All checks passed."))}>
      <label htmlFor="password">Password</label>
      <input id="password" type="password" autoComplete="new-password"
        {...register("password")} aria-invalid={!!errors.password}
        aria-describedby={errors.password ? "password-error" : undefined} />
      {errors.password && <p id="password-error" role="alert">{errors.password.message}</p>}

      <label htmlFor="confirm">Repeat password</label>
      <input id="confirm" type="password" autoComplete="new-password"
        {...register("confirmPassword")} aria-invalid={!!errors.confirmPassword}
        aria-describedby={errors.confirmPassword ? "confirm-error" : undefined} />
      {errors.confirmPassword && <p id="confirm-error" role="alert">{errors.confirmPassword.message}</p>}

      <label htmlFor="age">Age</label>
      <input id="age" type="number" {...register("age", { valueAsNumber: true })} aria-invalid={!!errors.age}
        aria-describedby={errors.age ? "age-error" : undefined} />
      {errors.age && <p id="age-error" role="alert">{errors.age.message}</p>}
      <button type="submit">Check answers</button>
    </form>
  );
}
