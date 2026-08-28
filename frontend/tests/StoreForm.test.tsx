import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StoreForm } from "../src/components/StoreForm";

vi.mock("../src/api/client", () => ({
  storePackage: vi.fn(),
}));

import { storePackage } from "../src/api/client";

const mockedStore = vi.mocked(storePackage);

describe("StoreForm", () => {
  beforeEach(() => {
    mockedStore.mockReset();
  });

  it("shows locker id and pickup code on success", async () => {
    mockedStore.mockResolvedValue({ lockerId: "locker-1", pickupCode: "ABC123" });
    render(<StoreForm onStored={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Store package" }));
    expect(await screen.findByText("locker-1")).toBeDefined();
    expect(screen.getByText("ABC123")).toBeDefined();
  });

  it("sends the selected package size", async () => {
    mockedStore.mockResolvedValue({ lockerId: "locker-2", pickupCode: "XYZ789" });
    render(<StoreForm onStored={() => {}} />);
    fireEvent.change(screen.getByLabelText("Package size"), { target: { value: "LARGE" } });
    fireEvent.click(screen.getByRole("button", { name: "Store package" }));
    await screen.findByText("locker-2");
    expect(mockedStore).toHaveBeenCalledWith("LARGE");
  });

  it("shows error message when no locker is available", async () => {
    mockedStore.mockRejectedValue(new Error("No suitable locker available for this package size"));
    render(<StoreForm onStored={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Store package" }));
    expect(
      await screen.findByText("No suitable locker available for this package size"),
    ).toBeDefined();
  });
});
