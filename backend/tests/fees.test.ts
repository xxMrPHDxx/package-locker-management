import { describe, expect, it } from "vitest";
import { MemoryStore } from "../src/store/memoryStore.js";
import { LockerService } from "../src/domain/lockerService.js";
import { PackageService } from "../src/domain/packageService.js";
import { defaultConfig } from "../src/config.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const T0 = 1_700_000_000_000;

function buildEnv(now: () => number) {
  const store = new MemoryStore();
  const lockerService = new LockerService(store);
  lockerService.createLocker("SMALL");
  lockerService.createLocker("MEDIUM");
  const packageService = new PackageService(store, lockerService, defaultConfig(), now);
  return { packageService };
}

function storeAndRetrieve(elapsedMs: number) {
  let now = T0;
  const { packageService } = buildEnv(() => now);
  const stored = packageService.storePackage("SMALL");
  now = T0 + elapsedMs;
  return packageService.retrievePackage(stored.lockerId, stored.pickupCode).storageCharge;
}

describe("Storage charges", () => {
  it("charges nothing when retrieved immediately", () => {
    expect(storeAndRetrieve(0)).toBe(0);
  });

  it("charges X for one 24h day", () => {
    expect(storeAndRetrieve(1 * DAY_MS)).toBe(1);
  });

  it("charges X for partial first day", () => {
    expect(storeAndRetrieve(1)).toBe(1);
  });

  it("charges 5X at exactly 5 days boundary", () => {
    expect(storeAndRetrieve(5 * DAY_MS)).toBe(5);
  });

  it("charges 5X + 2X for first day of tier 2", () => {
    expect(storeAndRetrieve(5 * DAY_MS + 1)).toBe(7);
  });

  it("charges 5X + 2X at exactly 6 days", () => {
    expect(storeAndRetrieve(6 * DAY_MS)).toBe(7);
  });

  it("charges 5X + 10X at exactly 10 days", () => {
    expect(storeAndRetrieve(10 * DAY_MS)).toBe(15);
  });

  it("charges 5X + 10X + 3X for first day of tier 3", () => {
    expect(storeAndRetrieve(10 * DAY_MS + 1)).toBe(18);
  });

  it("charges 5X + 10X at exactly 11 days", () => {
    expect(storeAndRetrieve(11 * DAY_MS)).toBe(18);
  });

  it("charges 5X + 10X + 6X for 12 days", () => {
    expect(storeAndRetrieve(12 * DAY_MS)).toBe(21);
  });

  it("uses elapsed time from storedAt, not wall clock", () => {
    let now = T0;
    const { packageService } = buildEnv(() => now);
    const stored = packageService.storePackage("SMALL");
    now = T0 + 12 * DAY_MS;
    const result = packageService.retrievePackage(stored.lockerId, stored.pickupCode);
    expect(result.storageCharge).toBe(21);
  });
});
