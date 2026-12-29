import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { resolverSchema } from "./resolver-schema";

type RawValues = z.input<typeof resolverSchema>;
type ParsedValues = z.output<typeof resolverSchema>;
export default function ResolverForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<RawValues, unknown, ParsedValues>({
    resolver: zodResolver(resolverSchema),
    defaultValues: { email: "", age: "", address: { city: "" } }, mode: "onBlur",
  });
  return <form noValidate onSubmit={handleSubmit(parsed => alert(`Age type: ${typeof parsed.age}`))}>
    <label htmlFor="resolver-email">Email</label>
    <input id="resolver-email" type="email" {...register("email")} aria-invalid={!!errors.email}
      aria-describedby={errors.email ? "resolver-email-error" : undefined} />
    {errors.email && <p id="resolver-email-error" role="alert">{errors.email.message}</p>}
    <label htmlFor="resolver-age">Age</label>
    <input id="resolver-age" inputMode="numeric" {...register("age")} aria-invalid={!!errors.age}
      aria-describedby={errors.age ? "resolver-age-error" : undefined} />
    {errors.age && <p id="resolver-age-error" role="alert">{errors.age.message}</p>}
    <label htmlFor="resolver-city">City</label>
    <input id="resolver-city" {...register("address.city")} aria-invalid={!!errors.address?.city}
      aria-describedby={errors.address?.city ? "resolver-city-error" : undefined} />
    {errors.address?.city && <p id="resolver-city-error" role="alert">{errors.address.city.message}</p>}
    <button type="submit">Validate and parse</button>
  </form>;
}
