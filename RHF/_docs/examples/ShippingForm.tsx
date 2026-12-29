import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { shippingSchema } from "./shipping-schema";
import { FormProvider, useForm, useFormContext, useFormState } from "react-hook-form";

type Values = z.input<typeof shippingSchema>;

function AddressSection() {
  const { register, control } = useFormContext<Values>();
  const { errors } = useFormState({ control, name: ["address.city", "address.postalCode"] });
  return (
    <fieldset>
      <legend>Shipping address</legend>
      <label htmlFor="city">City</label>
      <input id="city" {...register("address.city")}
        aria-invalid={!!errors.address?.city}
        aria-describedby={errors.address?.city ? "city-error" : undefined} />
      {errors.address?.city && <p id="city-error" role="alert">{errors.address.city.message}</p>}
      <label htmlFor="postal">Postal code</label>
      <input id="postal" {...register("address.postalCode")}
        aria-invalid={!!errors.address?.postalCode}
        aria-describedby={errors.address?.postalCode ? "postal-error" : undefined} />
      {errors.address?.postalCode && <p id="postal-error" role="alert">{errors.address.postalCode.message}</p>}
    </fieldset>
  );
}

export default function ShippingForm() {
  const methods = useForm<Values>({
    resolver: zodResolver(shippingSchema), defaultValues: { address: { city: "", postalCode: "" } } });
  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(values => alert(values.address.city))}>
        <AddressSection />
        <button type="submit">Save address</button>
      </form>
    </FormProvider>
  );
}
