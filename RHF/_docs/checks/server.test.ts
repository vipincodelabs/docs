// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { createSignupHandler } from "../examples/signup-handler";
import { createUploadHandler } from "../examples/upload-handler";
import { postSignup } from "../examples/signup-api";
import { signupResponseSchema, type SignupValues } from "../examples/signup-schema";
import { checkProfile } from "../examples/actions";
import { saveProfileToServer } from "../examples/save-profile-api";

const values: SignupValues = { name: " Sam ", email: "sam@example.com", city: "Delhi", postalCode: "110001", accepted: true };
const request = (body: unknown) => new Request("https://example.test/api/signup", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});
const allowRequest = async () => true;

describe("the shared server schema boundary", () => {
  it("rejects forged invalid data before persistence", async () => {
    const createAccount = vi.fn(async () => ({ ok: true as const, accountId: "one" }));
    const response = await createSignupHandler({ allowRequest, createAccount })(request({ ...values, accepted: "true" }));
    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.fieldErrors.accepted).toBeTruthy();
    expect(createAccount).not.toHaveBeenCalled();
  });
  it("passes only normalized, allowed values to persistence", async () => {
    const createAccount = vi.fn(async () => ({ ok: true as const, accountId: "one" }));
    const response = await createSignupHandler({ allowRequest, createAccount })(request({ ...values, isAdmin: true }));
    expect(response.status).toBe(201);
    expect(createAccount).toHaveBeenCalledWith({ ...values, name: "Sam" });
    expect(signupResponseSchema.parse(await response.json())).toEqual({ ok: true, accountId: "one" });
  });
  it("returns a field rejection for an atomic unique-email failure", async () => {
    const handler = createSignupHandler({ allowRequest, createAccount: async () => ({ ok: false, reason: "email-taken" }) });
    const response = await handler(request(values));
    expect(response.status).toBe(422);
    expect((await response.json()).fieldErrors.email).toBe("This email is already used.");
  });
  it("rejects malformed JSON and oversized streamed input", async () => {
    const createAccount = vi.fn(async () => ({ ok: true as const, accountId: "one" }));
    const handler = createSignupHandler({ allowRequest, createAccount });
    const bad = new Request("https://example.test", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" });
    expect((await handler(bad)).status).toBe(400);
    expect((await handler(request({ ...values, padding: "x".repeat(20_000) }))).status).toBe(413);
    expect(createAccount).not.toHaveBeenCalled();
  });
  it("enforces request policy before reading or saving", async () => {
    const createAccount = vi.fn(async () => ({ ok: true as const, accountId: "one" }));
    const handler = createSignupHandler({ allowRequest: async () => false, createAccount });
    expect((await handler(request(values))).status).toBe(429);
    expect(createAccount).not.toHaveBeenCalled();
  });
  it("does not disclose persistence exception details", async () => {
    const handler = createSignupHandler({ allowRequest, createAccount: async () => { throw Error("secret database details"); } });
    const response = await handler(request(values));
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret");
  });
  it("fails closed if the request policy service is unavailable", async () => {
    const createAccount = vi.fn(async () => ({ ok: true as const, accountId: "one" }));
    const response = await createSignupHandler({ allowRequest: async () => { throw Error("unavailable"); }, createAccount })(request(values));
    expect(response.status).toBe(503);
    expect(createAccount).not.toHaveBeenCalled();
  });
  it("the HTTP adapter rejects an unvalidated success body", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true }));
    try { await expect(postSignup(values)).rejects.toThrow("unexpected response"); }
    finally { spy.mockRestore(); }
  });
  it("the HTTP adapter preserves documented field errors", async () => {
    const result = { ok: false, message: "Check email.", fieldErrors: { email: "Already used." } };
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(result, { status: 422 }));
    try { expect(await postSignup(values)).toEqual(result); }
    finally { spy.mockRestore(); }
  });
  it("the Server Action rejects direct invalid calls with Zod", async () => {
    const invalid = { name: 7 } as unknown as { name: string };
    expect((await checkProfile({ status: "idle" }, invalid)).status).toBe("error");
    expect((await checkProfile({ status: "idle" }, { name: " Sam " })).status).toBe("success");
  });
  it("checks multipart files before invoking the image storage service", async () => {
    const storeImages = vi.fn(async () => [{ id: "image-one", url: "https://storage.example.test/one" }]);
    const handler = createUploadHandler({ authorize: async () => true, storeImages });
    const invalid = new FormData(); invalid.append("images", "not a file");
    expect((await handler(new Request("https://example.test/api/uploads", { method: "POST", body: invalid }))).status).toBe(422);
    expect(storeImages).not.toHaveBeenCalled();
    const valid = new FormData(); valid.append("images", new File(["bytes"], "image.png", { type: "image/png" }));
    expect((await handler(new Request("https://example.test/api/uploads", { method: "POST", body: valid }))).status).toBe(201);
    expect(storeImages).toHaveBeenCalledOnce();
  });
  it.each([
    [200, { ok: true, profile: { name: 7, email: "sam@example.com" } }],
    [200, { ok: false, message: "Unexpected rejection status." }],
    [500, { ok: true, profile: { name: "Sam", email: "sam@example.com" } }],
  ])("rejects an invalid profile response contract (%s)", async (status, body) => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body, { status }));
    try { await expect(saveProfileToServer({ name: "Sam", email: "sam@example.com" })).rejects.toThrow("Could not save"); }
    finally { spy.mockRestore(); }
  });
  it("returns a validated normalized profile to reset after saving", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true,
      profile: { name: " Sam ", email: "sam@example.com" } }));
    try { expect(await saveProfileToServer({ name: "Sam", email: "sam@example.com" }))
      .toEqual({ ok: true, profile: { name: "Sam", email: "sam@example.com" } }); }
    finally { spy.mockRestore(); }
  });
});
