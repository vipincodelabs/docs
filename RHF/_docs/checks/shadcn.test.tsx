import { beforeAll, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PreferencesForm from "../examples/PreferencesForm";

beforeAll(() => {
  // Browser APIs absent from jsdom, used by Radix's focus/positioning code.
  HTMLElement.prototype.scrollIntoView = () => {};
  HTMLElement.prototype.hasPointerCapture = () => false;
  HTMLElement.prototype.setPointerCapture = () => {};
  HTMLElement.prototype.releasePointerCapture = () => {};
});

it("connects the actual shadcn Input and Select to Zod errors and valid output", async () => {
  const user = userEvent.setup();
  const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
  try {
    render(<PreferencesForm />);
    await user.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(await screen.findByText("Enter your email.")).toBeInTheDocument();
    expect(await screen.findByText("Choose a language.")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Email" }), "sam@example.com");
    await user.click(screen.getByRole("combobox", { name: "Language" }));
    await user.click(await screen.findByRole("option", { name: "English" }));
    await user.click(screen.getByRole("button", { name: "Save preferences" }));
    await waitFor(() => expect(alert).toHaveBeenCalledWith("Language: en"));
  } finally { alert.mockRestore(); }
});
