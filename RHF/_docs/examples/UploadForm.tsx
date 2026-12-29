import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageUpload } from "./ImageUpload";
import { createUploadSchema, type UploadValues } from "./image-schema";

// POST /api/uploads must validate the multipart data and persist every file
// before returning 2xx. It is an application endpoint, not an RHF service.
export async function uploadToServer(files: File[]) {
  const body = new FormData();
  for (const file of files) body.append("images", file, file.name);
  const response = await fetch("/api/uploads", { method: "POST", body });
  if (!response.ok) throw new Error("Upload failed. Please try again.");
}
export default function UploadForm({ send = uploadToServer, multiple = true, maxFiles = 5 }: {
  send?: (files: File[]) => Promise<void>; multiple?: boolean; maxFiles?: number;
}) {
  const [message, setMessage] = useState("");
  const schema = useMemo(() => createUploadSchema({ multiple, maxFiles }), [multiple, maxFiles]);
  const { control, handleSubmit, reset, clearErrors, setError, formState: { isSubmitting, errors } } = useForm<UploadValues>({
    resolver: zodResolver(schema), defaultValues: { images: [] }, mode: "onChange",
  });
  return <form noValidate onSubmit={handleSubmit(async values => {
    setMessage(""); clearErrors("root.upload");
    try {
      await send(values.images);
      reset({ images: [] }); setMessage("Images uploaded.");
    } catch { setError("root.upload", { type: "server", message: "Upload failed. Please try again." }); }
  })}>
    <ImageUpload control={control} multiple={multiple} maxFiles={maxFiles} disabled={isSubmitting} />
    {errors.root?.upload && <p role="alert">{errors.root.upload.message}</p>}
    <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Uploading…" : "Upload images"}</button>
    <button type="button" disabled={isSubmitting} onClick={() => { reset({ images: [] }); setMessage(""); }}>Clear</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
