import { memo } from "react";
import { useFormContext, useWatch } from "react-hook-form";

type Values = { title: string; notes: string };
const TitlePreview = memo(function TitlePreview({ title }: { title: string }) {
  return <p>{title || "Untitled"}</p>;
});

export function ConnectedTitlePreview() {
  const { control } = useFormContext<Values>();
  const title = useWatch({ control, name: "title" });
  return <TitlePreview title={title} />;
}
