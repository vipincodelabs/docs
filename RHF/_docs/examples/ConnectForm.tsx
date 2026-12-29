import type { ReactNode } from "react";
import { useFormContext, type FieldValues, type UseFormReturn } from "react-hook-form";

export function ConnectForm<T extends FieldValues, O extends FieldValues = T>({ children }: {
  children: (methods: UseFormReturn<T, unknown, O>) => ReactNode;
}) {
  const methods = useFormContext<T, unknown, O>();
  if (!methods) throw new Error("ConnectForm needs a FormProvider.");
  return children(methods);
}
