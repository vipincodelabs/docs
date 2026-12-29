import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { RhfInput } from "../examples/RhfInput";
import { RhfSelect } from "../examples/RhfSelect";
import { TextField } from "../examples/TextField";

const schema = z.object({ amount: z.string().transform(Number), language: z.string(), count: z.number() });
type Input = z.input<typeof schema>;
type Output = z.output<typeof schema>;
export function TransformTypeContract() {
  const { control, register } = useForm<Input, unknown, Output>({ resolver: zodResolver(schema),
    defaultValues: { amount: "", language: "", count: 0 } });
  return <>
    <RhfInput control={control} name="amount" label="Amount" inputMode="decimal" />
    <RhfSelect control={control} name="language" label="Language" options={[{ value: "en", label: "English" }]} />
    <TextField register={register} name="amount" label="Amount" />
    {/* @ts-expect-error numeric input paths do not belong to a text wrapper */}
    <TextField register={register} name="count" label="Count" />
  </>;
}
