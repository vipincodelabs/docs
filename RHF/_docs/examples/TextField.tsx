import { useId, type InputHTMLAttributes } from "react";
import type { FieldPathByValue, FieldValues, UseFormRegister } from "react-hook-form";

type TextType = "text" | "email" | "password" | "tel" | "url";
type Props<T extends FieldValues, N extends FieldPathByValue<T, string>> = {
  name: N;
  label: string;
  register: UseFormRegister<T>;
  error?: string;
  type?: TextType;
} & Pick<InputHTMLAttributes<HTMLInputElement>, "placeholder" | "autoComplete" | "readOnly">;

export function TextField<T extends FieldValues, N extends FieldPathByValue<T, string>>({
  name, label, register, error, type = "text", ...inputProps
}: Props<T, N>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input {...inputProps} id={id} type={type} {...register(name)}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}
