import { useId, type InputHTMLAttributes } from "react";
import {
  useController, type Control, type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";
import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props<T extends FieldValues, N extends FieldPathByValue<T, string>, O extends FieldValues> = {
  control: Control<T, unknown, O>;
  name: N;
  label: string;
  description?: string;
  type?: "text" | "email" | "password" | "tel" | "url";
} & Pick<InputHTMLAttributes<HTMLInputElement>, "placeholder" | "autoComplete" | "inputMode" | "readOnly">;

export function RhfInput<T extends FieldValues, N extends FieldPathByValue<T, string>, O extends FieldValues = T>({
  control, name, label, description, type = "text", ...props
}: Props<T, N, O>) {
  const id = useId();
  const { field, fieldState } = useController({ control, name });
  const describedBy = [description && `${id}-hint`, fieldState.error && `${id}-error`]
    .filter(Boolean).join(" ") || undefined;
  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input {...props} {...field} value={String(field.value ?? "")} id={id} type={type}
        aria-invalid={fieldState.invalid} aria-describedby={describedBy} />
      {description && <FieldDescription id={`${id}-hint`}>{description}</FieldDescription>}
      {fieldState.error && <FieldError id={`${id}-error`} errors={[fieldState.error]} />}
    </Field>
  );
}
