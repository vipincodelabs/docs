import { describe, expect, it } from "vitest";
import { conditionalSchema, contactSchema, inventorySchema, resolverSchema, validationSchema } from "../examples/schemas";
import { createUploadSchema, MAX_IMAGE_BYTES } from "../examples/image-schema";
import { signupSchema } from "../examples/signup-schema";

describe("Zod schema contracts", () => {
  it("trims submitted contact values and rejects whitespace-only names", () => {
    expect(contactSchema.parse({ name: " Sam ", email: " sam@example.com ", message: " A useful message. " }))
      .toEqual({ name: "Sam", email: "sam@example.com", message: "A useful message." });
    expect(contactSchema.safeParse({ name: "   ", email: "sam@example.com", message: "A useful message." }).success).toBe(false);
  });
  it("parses an age into a number without turning blank or decimal text into an age", () => {
    const valid = { email: "sam@example.com", age: " 21 ", address: { city: " Delhi " } };
    expect(resolverSchema.parse(valid)).toEqual({ email: "sam@example.com", age: 21, address: { city: "Delhi" } });
    for (const age of ["", "  ", "17", "21.5", "1e2", "Infinity", "bad"]) {
      expect(resolverSchema.safeParse({ ...valid, age }).success).toBe(false);
    }
  });
  it("checks password confirmation even if an unrelated field has a type error", () => {
    const result = validationSchema.safeParse({ password: "secret-123", confirmPassword: "different", age: "not a number" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.map(issue => issue.path.join("."))).toContain("confirmPassword");
  });
  it("requires company only for business and strips it from personal output", () => {
    expect(conditionalSchema.parse({ accountType: "personal", company: "Old company", budget: "" }))
      .toEqual({ accountType: "personal", budget: null });
    expect(conditionalSchema.safeParse({ accountType: "business", company: "", budget: "100" }).success).toBe(false);
    expect(conditionalSchema.parse({ accountType: "business", company: " Acme ", budget: "100.50" }).budget).toBe(100.5);
  });
  it("validates every inventory row regardless of which inputs are mounted", () => {
    const items = Array.from({ length: 1000 }, (_, index) => ({ sku: `SKU-${index}`, quantity: 0 }));
    items[999].quantity = -1;
    const result = inventorySchema.safeParse({ items });
    if (result.success) throw new Error("Invalid offscreen row was accepted.");
    expect(result.error.issues[0].path).toEqual(["items", 999, "quantity"]);
  });
  it("does not accept a forged consent value", () => {
    const values = { name: "Sam", email: "sam@example.com", city: "Delhi", postalCode: "110001" };
    for (const accepted of [false, "true", 1, undefined]) {
      expect(signupSchema.safeParse({ ...values, accepted }).success).toBe(false);
    }
  });
  it("validates file objects, bytes, MIME metadata, and single/multiple limits", () => {
    const png = new File(["png"], "image.png", { type: "image/png" });
    const wrongType = new File(["text"], "image.png", { type: "text/plain" });
    const empty = new File([], "empty.png", { type: "image/png" });
    const large = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "large.png", { type: "image/png" });
    expect(createUploadSchema().safeParse({ images: [png] }).success).toBe(true);
    for (const images of [[], [wrongType], [empty], [large], ["fake-file"], Array(6).fill(png)]) {
      expect(createUploadSchema().safeParse({ images }).success).toBe(false);
    }
    expect(createUploadSchema({ multiple: false }).safeParse({ images: [png, png] }).success).toBe(false);
  });
});
