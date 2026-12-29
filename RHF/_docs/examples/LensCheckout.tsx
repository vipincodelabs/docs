import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema } from "./checkout-schema";
import { useId } from "react";
import { useForm, useController } from "react-hook-form";
import { useLens, type Lens } from "@hookform/lenses";

type Address = { city: string; postalCode: string };
type Checkout = z.input<typeof checkoutSchema>;

function AddressFields({ lens, title }: { lens: Lens<Address>; title: string }) {
  const id = useId();
  const city = useController({
    ...lens.focus("city").interop(),

  });
  const postal = useController({
    ...lens.focus("postalCode").interop(),

  });
  return (
    <fieldset>
      <legend>{title}</legend>
      <label htmlFor={`${id}-city`}>City</label>
      <input id={`${id}-city`} {...city.field} aria-invalid={city.fieldState.invalid}
        aria-describedby={city.fieldState.error ? `${id}-city-error` : undefined} />
      {city.fieldState.error && <p id={`${id}-city-error`} role="alert">{city.fieldState.error.message}</p>}
      <label htmlFor={`${id}-postal`}>Postal code</label>
      <input id={`${id}-postal`} {...postal.field} aria-invalid={postal.fieldState.invalid}
        aria-describedby={postal.fieldState.error ? `${id}-postal-error` : undefined} />
      {postal.fieldState.error && <p id={`${id}-postal-error`} role="alert">{postal.fieldState.error.message}</p>}
    </fieldset>
  );
}

export default function LensCheckout() {
  const { control, handleSubmit } = useForm<Checkout>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shipping: { city: "", postalCode: "" },
      billing: { city: "", postalCode: "" },
    },
  });
  const lens = useLens({ control });
  return (
    <form noValidate onSubmit={handleSubmit(values => alert(values.shipping.city))}>
      <AddressFields title="Shipping" lens={lens.focus("shipping")} />
      <AddressFields title="Billing" lens={lens.focus("billing")} />
      <button type="submit">Continue</button>
    </form>
  );
}
