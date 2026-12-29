import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { reviewSchema } from "./review-schema";
import { useId } from "react";
import { useController, useForm, type Control } from "react-hook-form";

type ReviewValues = z.input<typeof reviewSchema>;

function RatingField({ control }: { control: Control<ReviewValues> }) {
  const id = useId();
  const { field, fieldState } = useController({
    control, name: "rating",
  });
  return (
    <fieldset aria-describedby={fieldState.error ? id : undefined}>
      <legend>How was your experience?</legend>
      {[1, 2, 3, 4, 5].map((rating, index) => (
        <label key={rating}>
          <input type="radio" name={field.name}
            ref={index === 0 ? field.ref : undefined}
            checked={field.value === rating}
            onChange={() => field.onChange(rating)}
            onBlur={field.onBlur} aria-invalid={fieldState.invalid} />
          {rating} stars
        </label>
      ))}
      {fieldState.error && <p id={id} role="alert">{fieldState.error.message}</p>}
    </fieldset>
  );
}

export default function ReviewForm() {
  const { control, handleSubmit } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema), defaultValues: { rating: 0 } });
  return (
    <form noValidate onSubmit={handleSubmit(values => alert(`Rating: ${values.rating}`))}>
      <RatingField control={control} />
      <button type="submit">Send review</button>
    </form>
  );
}
