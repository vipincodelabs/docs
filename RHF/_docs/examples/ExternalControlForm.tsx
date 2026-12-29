import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { externalSchema } from "./external-schema";
import { useEffect, useState } from "react";
import { createFormControl, useForm, useWatch, type Control } from "react-hook-form";

type Values = z.input<typeof externalSchema>;

function Preview({ control }: { control: Control<Values> }) {
  const title = useWatch({ control, name: "title" });
  return <p>Preview: {title || "Untitled"}</p>;
}

export default function ExternalControlForm() {
  // One instance per mounted form owner. Never recreate this during each render.
  const [external] = useState(() => createFormControl<Values>({
    resolver: zodResolver(externalSchema),
    defaultValues: { title: "" },
  }));
  const { register, handleSubmit } = useForm<Values>({ formControl: external.formControl });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = external.formControl.subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        const snapshot = { title: values.title };
        clearTimeout(timer);
        timer = setTimeout(() => {
          try { sessionStorage.setItem("article-title-draft", JSON.stringify(snapshot)); }
          catch { /* Storage may be unavailable. The form still works. */ }
        }, 400);
      },
    });
    return () => { clearTimeout(timer); unsubscribe(); };
  }, [external]);

  return (
    <form onSubmit={handleSubmit(values => alert(values.title))}>
      <label htmlFor="title">Article title</label>
      <input id="title" {...register("title")} />
      <Preview control={external.control} />
      <button type="submit">Preview submission</button>
    </form>
  );
}
