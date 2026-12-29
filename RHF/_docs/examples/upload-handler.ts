import { createUploadSchema } from "./image-schema";

type Dependencies = {
  authorize: (request: Request) => Promise<boolean>;
  // Must inspect actual bytes, choose safe storage names, and clean up partial
  // failures. Never trust browser MIME metadata or the original filename.
  storeImages: (files: File[]) => Promise<{ id: string; url: string }[]>;
};
export function createUploadHandler({ authorize, storeImages }: Dependencies) {
  return async function POST(request: Request) {
    if (!await authorize(request)) return Response.json({ message: "Not allowed." }, { status: 403 });
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) {
      return Response.json({ message: "Send multipart form data." }, { status: 415 });
    }
    // Configure a real streamed body limit at your server/proxy before formData().
    // A Content-Length header check alone does not enforce the actual body size.
    let data: FormData;
    try { data = await request.formData(); }
    catch { return Response.json({ message: "Invalid multipart data." }, { status: 400 }); }
    const parsed = createUploadSchema().safeParse({ images: data.getAll("images") });
    if (!parsed.success) return Response.json({ message: "Check your images.",
      issues: parsed.error.issues.map(issue => ({ path: issue.path, message: issue.message })) }, { status: 422 });
    try {
      const images = await storeImages(parsed.data.images);
      return Response.json({ images }, { status: 201, headers: { "Cache-Control": "no-store" } });
    } catch { return Response.json({ message: "Could not store the images." }, { status: 500 }); }
  };
}
