import type { ReactNode } from "react";
import { FormProvider, useForm, type DefaultValues, type FieldValues, type SubmitHandler, type Resolver } from "react-hook-form";

export function SmartForm<T extends FieldValues, O extends FieldValues = T>({ defaultValues, resolver, onSubmit, children }: {
  defaultValues: DefaultValues<T>;
  resolver: Resolver<T, unknown, O>;
  onSubmit: SubmitHandler<O>;
  children: ReactNode;
}) {
  const methods = useForm<T, unknown, O>({ defaultValues, resolver });
  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(onSubmit)}>{children}</form>
    </FormProvider>
  );
}
