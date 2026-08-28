import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RetrieveForm } from "../src/components/RetrieveForm";

vi.mock("../src/api/client", () => ({
  retrievePackage: vi.fn(),
}));

import { retrievePackage } from "../src/api/client";

const mockedRetrieve = vi.mocked(retrievePackage);

function fillForm(lockerId: string, code: string) {
  fireEvent.change(screen.getByLabelText("Locker ID"), { target: { value: lockerId } });
  fireEvent.change(screen.getByLabelText("Pickup code"), { target: { value: code } });
}

describe("RetrieveForm", () => {
  beforeEach(() => {
    mockedRetrieve.mockReset();
  });

  it("shows storage charge on successful retrieval", async () => {
    mockedRetrieve.mockResolvedValue({
      packageId: "pkg-1",
      size: "SMALL",
      storedAt: 1_700_000_000_000,
      storageCharge: 7,
    });
    render(<RetrieveForm onRetrieved={() => {}} />);
    fillForm("locker-1", "ABC123");
    fireEvent.click(screen.getByRole("button", { name: "Retrieve package" }));
    expect(await screen.findByText("7 units")).toBeDefined();
    expect(mockedRetrieve).toHaveBeenCalledWith({ lockerId: "locker-1", pickupCode: "ABC123" });
  });

  it("disables submit until both fields are filled", () => {
    render(<RetrieveForm onRetrieved={() => {}} />);
    const button = screen.getByRole("button", { name: "Retrieve package" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fillForm("locker-1", "ABC123");
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it("shows error message on invalid pickup code", async () => {
    mockedRetrieve.mockRejectedValue(new Error("Invalid pickup code for this locker"));
    render(<RetrieveForm onRetrieved={() => {}} />);
    fillForm("locker-1", "WRONG");
    fireEvent.click(screen.getByRole("button", { name: "Retrieve package" }));
    expect(await screen.findByText("Invalid pickup code for this locker")).toBeDefined();
  });
});
