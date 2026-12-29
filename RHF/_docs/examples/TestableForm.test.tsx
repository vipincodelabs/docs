import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TestableForm from "./TestableForm";

describe("name form", () => {
  it("blocks an empty form", async () => {
    const user = userEvent.setup();
    const save = vi.fn(async (_values: { name: string }) => {});
    render(<TestableForm save={save} />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter a name.");
    expect(save).not.toHaveBeenCalled();
  });

  it("submits valid data and reports success", async () => {
    const user = userEvent.setup();
    const save = vi.fn(async (_values: { name: string }) => {});
    render(<TestableForm save={save} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Sam");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Saved.");
    await waitFor(() => expect(save).toHaveBeenCalledWith({ name: "Sam" }));
  });

  it("keeps the answer after a request fails", async () => {
    const user = userEvent.setup();
    const save = vi.fn(async () => { throw new Error("offline"); });
    render(<TestableForm save={save} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Sam");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save.");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Sam");
  });
});
