import { useId } from "react";
import {
  useController, type Control, type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

type Props<T extends FieldValues, N extends FieldPathByValue<T, string>, O extends FieldValues> = {
  control: Control<T, unknown, O>;
  name: N;
  label: string;
  options: readonly { value: string; label: string }[];
};

export function RhfSelect<T extends FieldValues, N extends FieldPathByValue<T, string>, O extends FieldValues = T>({
  control, name, label, options,
}: Props<T, N, O>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select name={field.name} value={String(field.value ?? "")}
        onValueChange={field.onChange} disabled={field.disabled}>
        <SelectTrigger id={id} ref={field.ref} onBlur={field.onBlur}
          aria-invalid={fieldState.invalid}
          aria-describedby={fieldState.error ? `${id}-error` : undefined}>
          <SelectValue placeholder="Choose one" />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {fieldState.error && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
    </Field>
  );
}
