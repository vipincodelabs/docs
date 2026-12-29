import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { inventorySchema } from "./inventory-schema";
import type { z } from "zod";
import { List, useListRef, type RowComponentProps } from "react-window";
import { useForm, useFormState, type Control, type UseFormRegister } from "react-hook-form";

type Values = z.input<typeof inventorySchema>;
type RowProps = { register: UseFormRegister<Values>; control: Control<Values>; skus: string[] };


function InventoryRow({ index, style, ariaAttributes, register, control, skus }: RowComponentProps<RowProps>) {
  const name = `items.${index}.quantity` as const;
  const { errors } = useFormState({ control, name, exact: true });
  const error = errors.items?.[index]?.quantity;
  return (
    <div style={style} {...ariaAttributes}>
      <label htmlFor={name}>{skus[index]} quantity</label>
      <input id={name} type="number" {...register(name, { valueAsNumber: true })}
        aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} />
      {error && <p id={`${name}-error`} role="alert">{error.message}</p>}
    </div>
  );
}

const items = Array.from({ length: 1000 }, (_, index) => ({ sku: `SKU-${index + 1}`, quantity: 0 }));
const skus = items.map(item => item.sku);

export default function InventoryForm() {
  const listRef = useListRef(null);
  const [summary, setSummary] = useState("");
  const { register, control, handleSubmit } = useForm<Values>({
    defaultValues: { items }, resolver: zodResolver(inventorySchema), shouldUnregister: false, shouldFocusError: false,
  });
  return (
    <form noValidate onSubmit={handleSubmit(
      () => setSummary("All 1,000 rows are valid. Demo only; nothing was saved."),
      errors => {
        const index = Array.isArray(errors.items) ? errors.items.findIndex(Boolean) : -1;
        setSummary(index >= 0 ? `Row ${index + 1} needs attention.` : "Check the inventory.");
        if (index >= 0) listRef.current?.scrollToRow({ index, align: "center" });
      }
    )}>
      <List listRef={listRef} rowComponent={InventoryRow} rowCount={items.length}
        rowHeight={110} rowProps={{ register, control, skus }} style={{ height: 440 }} />
      <p role="status">{summary}</p>
      <button type="submit">Validate inventory</button>
    </form>
  );
}
