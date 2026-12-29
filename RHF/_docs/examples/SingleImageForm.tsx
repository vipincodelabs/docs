import UploadForm from "./UploadForm";
export default function SingleImageForm() {
  return <UploadForm multiple={false} maxFiles={1} />;
}
