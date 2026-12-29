import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { orderSchema } from "./order-schema";
import { useForm, useWatch, type Control } from "react-hook-form";

type Order = z.input<typeof orderSchema>;

function Total({ control }: { control: Control<Order> }) {
  const [quantity, gift] = useWatch({ control, name: ["quantity", "gift"] });
  const count = Number.isFinite(quantity) ? quantity : 0;
  return <p aria-live="polite">Total: ₹{count * 200 + (gift ? 50 : 0)}</p>;
}

export default function OrderForm() {
  const { register, control, handleSubmit } = useForm<Order>({
    resolver: zodResolver(orderSchema),
    defaultValues: { quantity: 1, gift: false },
  });
  return (
    <form onSubmit={handleSubmit(values => alert(`Quantity: ${values.quantity}`))}>
      <label htmlFor="quantity">Quantity</label>
      <input id="quantity" type="number" min={1}
        {...register("quantity", { valueAsNumber: true })} />
      <label><input type="checkbox" {...register("gift")} /> Gift wrap (+₹50)</label>
      <Total control={control} />
      <button type="submit">Order</button>
    </form>
  );
}
