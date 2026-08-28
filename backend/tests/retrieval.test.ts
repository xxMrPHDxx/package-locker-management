import { describe, expect, it } from "vitest";
import { MemoryStore } from "../src/store/memoryStore.js";
import { LockerService } from "../src/domain/lockerService.js";
import {
  InvalidPickupCodeError,
  NoPackageInLockerError,
  PackageService,
} from "../src/domain/packageService.js";
import { LockerNotFoundError } from "../src/domain/lockerService.js";
import { defaultConfig } from "../src/config.js";

function buildEnv() {
  const store = new MemoryStore();
  const lockerService = new LockerService(store);
  const locker = lockerService.createLocker("MEDIUM");
  const packageService = new PackageService(store, lockerService, defaultConfig());
  return { store, lockerService, packageService, locker };
}

describe("Package retrieval", () => {
  it("retrieves package with valid locker id and pickup code", () => {
    const { lockerService, packageService, locker } = buildEnv();
    const stored = packageService.storePackage("SMALL");
    const result = packageService.retrievePackage(stored.lockerId, stored.pickupCode);
    expect(result.packageId).toBeDefined();
    expect(result.size).toBe("SMALL");
    expect(lockerService.getLocker(locker.id)?.status).toBe("AVAILABLE");
  });

  it("makes locker unavailable for second retrieval", () => {
    const { packageService } = buildEnv();
    const stored = packageService.storePackage("SMALL");
    packageService.retrievePackage(stored.lockerId, stored.pickupCode);
    expect(() => packageService.retrievePackage(stored.lockerId, stored.pickupCode)).toThrow(
      NoPackageInLockerError,
    );
  });

  it("frees locker for reuse after retrieval", () => {
    const { lockerService, packageService } = buildEnv();
    const stored = packageService.storePackage("SMALL");
    packageService.retrievePackage(stored.lockerId, stored.pickupCode);
    const next = packageService.storePackage("SMALL");
    expect(next.lockerId).toBe(stored.lockerId);
    expect(lockerService.getLocker(next.lockerId)?.status).toBe("OCCUPIED");
  });

  it("rejects wrong pickup code", () => {
    const { lockerService, packageService } = buildEnv();
    const stored = packageService.storePackage("SMALL");
    expect(() => packageService.retrievePackage(stored.lockerId, "WRONG")).toThrow(
      InvalidPickupCodeError,
    );
    expect(lockerService.getLocker(stored.lockerId)?.status).toBe("OCCUPIED");
  });

  it("rejects unknown locker id", () => {
    const { packageService } = buildEnv();
    expect(() => packageService.retrievePackage("does-not-exist", "ABC123")).toThrow(
      LockerNotFoundError,
    );
  });

  it("rejects retrieval from empty locker", () => {
    const { packageService, locker } = buildEnv();
    expect(() => packageService.retrievePackage(locker.id, "ABC123")).toThrow(
      NoPackageInLockerError,
    );
  });

  it("requires code to match the package in that specific locker", () => {
    const { lockerService, packageService } = buildEnv();
    lockerService.createLocker("SMALL");
    const first = packageService.storePackage("SMALL");
    const second = packageService.storePackage("SMALL");
    expect(() => packageService.retrievePackage(first.lockerId, second.pickupCode)).toThrow(
      InvalidPickupCodeError,
    );
  });
});
