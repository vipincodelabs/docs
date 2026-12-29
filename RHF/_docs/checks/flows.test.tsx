import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignupWizard from "../examples/SignupWizard";
import UploadForm from "../examples/UploadForm";
import ContactForm from "../examples/ContactForm";
import type { SignupResponse, SignupValues } from "../examples/signup-schema";

function renderWizard() {
  const submitSignup = vi.fn(async (values: SignupValues): Promise<SignupResponse> =>
    values.email === "taken@example.com"
      ? { ok: false, message: "Please check your email.", fieldErrors: { email: "This email is already used." } }
      : { ok: true, accountId: "account-test" }
  );
  render(<SignupWizard submitSignup={submitSignup} />);
  return submitSignup;
}

describe("the documented wizard", () => {
  it("blocks empty steps and keeps answers when moving back", async () => {
    const user = userEvent.setup();
    renderWizard();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Enter at least 2 characters.")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Full name" }), "Sam");
    await user.type(screen.getByRole("textbox", { name: "Email" }), "sam@example.com");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "City" })).toHaveFocus());
    await user.type(screen.getByRole("textbox", { name: "City" }), "Delhi");
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("Sam");
  });

  it("reveals a server-rejected field and succeeds on retry", async () => {
    const user = userEvent.setup();
    renderWizard();
    await user.type(screen.getByRole("textbox", { name: "Full name" }), "Sam");
    await user.type(screen.getByRole("textbox", { name: "Email" }), "taken@example.com");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.type(screen.getByRole("textbox", { name: "City" }), "Delhi");
    await user.type(screen.getByRole("textbox", { name: "Postal code" }), "110001");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Accept the terms to continue.")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "I accept the terms" }));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("This email is already used.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus());
    await user.clear(screen.getByRole("textbox", { name: "Email" }));
    await user.type(screen.getByRole("textbox", { name: "Email" }), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Account created.")).toBeInTheDocument();
  });
});

describe("the documented uploader", () => {
  const revoke = vi.fn();
  beforeEach(() => {
    revoke.mockClear();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:preview") });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revoke });
  });
  it("selects multiple images, removes a preview, and sends the remaining file", async () => {
    const user = userEvent.setup();
    const send = vi.fn(async (_files: File[]) => {});
    render(<UploadForm send={send} />);
    const first = new File(["one"], "one.png", { type: "image/png" });
    const second = new File(["two"], "two.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("Images"), [first, second]);
    expect(screen.getAllByRole("img")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Remove one.png" }));
    expect(revoke).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Upload images" }));
    await waitFor(() => expect(send).toHaveBeenCalledWith([second]));
    expect(await screen.findByText("Images uploaded.")).toBeInTheDocument();
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });
  it("blocks more files than the configured limit", async () => {
    const user = userEvent.setup();
    const send = vi.fn(async (_files: File[]) => {});
    render(<UploadForm send={send} />);
    await user.upload(screen.getByLabelText("Images"), Array.from({ length: 6 }, (_, index) =>
      new File(["image"], index + ".png", { type: "image/png" })
    ));
    expect(await screen.findByRole("alert")).toHaveTextContent("Choose no more than 5 images.");
    await user.click(screen.getByRole("button", { name: "Upload images" }));
    expect(send).not.toHaveBeenCalled();
  });
});

describe("the first Zod form", () => {
  it("does not send invalid answers", async () => {
    const user = userEvent.setup(); const send = vi.fn(async () => {});
    render(<ContactForm send={send} />);
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
  });
  it("sends parsed values and reports success only after the service succeeds", async () => {
    const user = userEvent.setup(); const send = vi.fn(async () => {});
    render(<ContactForm send={send} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), " Sam ");
    await user.type(screen.getByRole("textbox", { name: "Email" }), "sam@example.com");
    await user.type(screen.getByRole("textbox", { name: "Message" }), " A useful message. ");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Message sent for Sam.");
    expect(send).toHaveBeenCalledWith({ name: "Sam", email: "sam@example.com", message: "A useful message." });
  });
  it("preserves answers after a request failure", async () => {
    const user = userEvent.setup();
    render(<ContactForm send={async () => { throw Error("offline"); }} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Sam");
    await user.type(screen.getByRole("textbox", { name: "Email" }), "sam@example.com");
    await user.type(screen.getByRole("textbox", { name: "Message" }), "A useful message.");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Message could not be sent.");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Sam");
  });
});
