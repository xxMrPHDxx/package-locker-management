import { describe, expect, it } from "vitest";
import type { LockerSize } from "@plm/shared";
import { MemoryStore } from "../src/store/memoryStore.js";
import { LockerService } from "../src/domain/lockerService.js";
import { PackageService, NoLockerAvailableError } from "../src/domain/packageService.js";
import { defaultConfig } from "../src/config.js";

function buildEnv(sizes: LockerSize[]) {
  const store = new MemoryStore();
  const lockerService = new LockerService(store);
  for (const size of sizes) {
    lockerService.createLocker(size);
  }
  const packageService = new PackageService(store, lockerService, defaultConfig());
  return { store, lockerService, packageService };
}

describe("Locker allocation", () => {
  it("assigns smallest available locker that fits the package", () => {
    const { lockerService, packageService } = buildEnv(["MEDIUM", "SMALL", "LARGE", "SMALL"]);
    const result = packageService.storePackage("SMALL");
    const locker = lockerService.getLocker(result.lockerId);
    expect(locker?.size).toBe("SMALL");
    expect(locker?.status).toBe("OCCUPIED");
  });

  it("assigns medium locker to medium package when only small and medium exist", () => {
    const { lockerService, packageService } = buildEnv(["SMALL", "SMALL", "MEDIUM"]);
    const result = packageService.storePackage("MEDIUM");
    expect(lockerService.getLocker(result.lockerId)?.size).toBe("MEDIUM");
  });

  it("assigns large locker to small package when only large exists", () => {
    const { lockerService, packageService } = buildEnv(["LARGE"]);
    const result = packageService.storePackage("SMALL");
    expect(lockerService.getLocker(result.lockerId)?.size).toBe("LARGE");
  });

  it("throws NoLockerAvailableError when no locker fits the package size", () => {
    const { packageService } = buildEnv(["SMALL", "SMALL"]);
    expect(() => packageService.storePackage("LARGE")).toThrow(NoLockerAvailableError);
  });

  it("throws NoLockerAvailableError when all lockers are occupied", () => {
    const { packageService } = buildEnv(["SMALL"]);
    packageService.storePackage("SMALL");
    expect(() => packageService.storePackage("SMALL")).toThrow(NoLockerAvailableError);
  });

  it("generates unique pickup codes per package", () => {
    const { packageService } = buildEnv(["SMALL", "SMALL", "SMALL", "SMALL"]);
    const codes = new Set<string>();
    for (let i = 0; i < 4; i++) {
      codes.add(packageService.storePackage("SMALL").pickupCode);
    }
    expect(codes.size).toBe(4);
  });

  it("regenerates pickup code when generated code collides with existing one", () => {
    const store = new MemoryStore();
    const lockerService = new LockerService(store);
    lockerService.createLocker("SMALL");
    lockerService.createLocker("SMALL");
    let calls = 0;
    const codeGenerator = () => (calls++ === 0 ? "ABC123" : "XYZ789");
    const packageService = new PackageService(
      store,
      lockerService,
      defaultConfig(),
      undefined,
      codeGenerator,
    );
    const first = packageService.storePackage("SMALL");
    expect(first.pickupCode).toBe("ABC123");
    const second = packageService.storePackage("SMALL");
    expect(second.pickupCode).toBe("XYZ789");
  });
});
