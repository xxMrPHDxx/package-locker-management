import { randomInt, randomUUID } from "node:crypto";
import type { LockerSize, Package, RetrieveResult, StoreResult } from "@plm/shared";
import type { Config } from "../config.js";
import { calculateStorageCharge } from "./feeCalculator.js";
import { LockerNotFoundError, LockerService } from "./lockerService.js";
import type { MemoryStore } from "../store/memoryStore.js";

export class NoLockerAvailableError extends Error {
  constructor() {
    super("No suitable locker available for this package size");
  }
}

export class InvalidPickupCodeError extends Error {
  constructor() {
    super("Invalid pickup code for this locker");
  }
}

export class NoPackageInLockerError extends Error {
  constructor() {
    super("No package stored in this locker");
  }
}

export type PickupCodeGenerator = () => string;

const CODE_CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generatePickupCode(length: number): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_CHARSET[randomInt(CODE_CHARSET.length)];
  }
  return code;
}

export class PackageService {
  constructor(
    private readonly store: MemoryStore,
    private readonly lockerService: LockerService,
    private readonly config: Config,
    private readonly now: () => number = () => Date.now(),
    private readonly codeGenerator: PickupCodeGenerator = () =>
      generatePickupCode(config.pickupCodeLength),
  ) {}

  storePackage(size: LockerSize): StoreResult {
    const locker = this.lockerService.findSmallestAvailableLocker(size);
    if (!locker) {
      throw new NoLockerAvailableError();
    }
    this.lockerService.reserveLocker(locker.id);
    let pickupCode = this.codeGenerator();
    while (this.store.pickupCodes.has(pickupCode)) {
      pickupCode = this.codeGenerator();
    }
    const pkg: Package = {
      id: randomUUID(),
      size,
      lockerId: locker.id,
      pickupCode,
      storedAt: this.now(),
    };
    this.store.packagesByLocker.set(locker.id, pkg);
    this.store.pickupCodes.add(pickupCode);
    return { lockerId: locker.id, pickupCode };
  }

  retrievePackage(lockerId: string, pickupCode: string): RetrieveResult {
    const locker = this.lockerService.getLocker(lockerId);
    if (!locker) {
      throw new LockerNotFoundError();
    }
    const pkg = this.store.packagesByLocker.get(lockerId);
    if (!pkg) {
      throw new NoPackageInLockerError();
    }
    if (pkg.pickupCode !== pickupCode) {
      throw new InvalidPickupCodeError();
    }
    const storageCharge = calculateStorageCharge(pkg.storedAt, this.now(), this.config.fee);
    this.store.packagesByLocker.delete(lockerId);
    this.store.pickupCodes.delete(pickupCode);
    this.lockerService.releaseLocker(lockerId);
    return {
      packageId: pkg.id,
      size: pkg.size,
      storedAt: pkg.storedAt,
      storageCharge,
    };
  }
}
