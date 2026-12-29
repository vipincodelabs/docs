import { useEffect, useId, useState } from "react";
import { useController, useFormState, type Control } from "react-hook-form";
import { IMAGE_TYPES, type UploadValues } from "./image-schema";
export type { UploadValues } from "./image-schema";

function ImagePreview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(file); setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url ? <img src={url} alt={`Preview of ${file.name}`} width={140} height={100}
    style={{ objectFit: "cover" }} /> : null;
}

// Validation belongs to createUploadSchema in the owning form.
export function ImageUpload({ control, multiple = true, maxFiles = 5, disabled = false }: {
  control: Control<UploadValues>; multiple?: boolean; maxFiles?: number; disabled?: boolean;
}) {
  const id = useId();
  const { field } = useController({ control, name: "images" });
  const { errors } = useFormState({ control, name: "images" });
  const files = field.value;
  const arrayError = errors.images?.root?.message ?? errors.images?.message;
  const hasErrors = !!errors.images;
  return <div>
    <label htmlFor={id}>{multiple ? "Images" : "Profile image"}</label>
    <p id={`${id}-hint`}>PNG, JPEG, WebP. Up to {multiple ? maxFiles : 1} file(s), 5 MB each.</p>
    <input id={id} type="file" name={field.name} ref={field.ref} accept={IMAGE_TYPES.join(",")}
      multiple={multiple} disabled={disabled} onBlur={field.onBlur} aria-invalid={hasErrors}
      aria-describedby={`${id}-hint${hasErrors ? ` ${id}-error` : ""}`}
      onChange={event => {
        const chosen = Array.from(event.currentTarget.files ?? []);
        if (chosen.length) field.onChange(multiple ? [...files, ...chosen] : chosen.slice(0, 1));
        event.currentTarget.value = "";
      }} />
    {hasErrors && <p id={`${id}-error`} role="alert">{arrayError ?? "Check the highlighted files below."}</p>}
    <ul>{files.map((file, index) => {
      const error = errors.images?.[index]?.message;
      return <li key={`${file.name}-${file.lastModified}-${index}`}>
        {IMAGE_TYPES.includes(file.type) && <ImagePreview file={file} />}
        <span>{file.name} ({Math.ceil(file.size / 1024)} KB)</span>
        {error && <p role="alert">{error}</p>}
        <button type="button" disabled={disabled} onClick={() => field.onChange(files.filter((_, i) => i !== index))}>
          Remove {file.name}
        </button>
      </li>;
    })}</ul>
  </div>;
}
