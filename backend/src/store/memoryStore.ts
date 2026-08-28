import type { Locker, Package, LockerStatus } from "@plm/shared";

export class MemoryStore {
  private readonly lockers = new Map<string, Locker>();
  private readonly packagesByLocker = new Map<string, Package>();
  private readonly pickupCodes = new Set<string>();

  saveLocker(locker: Locker): void {
    this.lockers.set(locker.id, locker);
  }

  getLocker(id: string): Locker | undefined {
    return this.lockers.get(id);
  }

  listLockers(): Locker[] {
    return [...this.lockers.values()];
  }

  updateLockerStatus(id: string, status: LockerStatus): void {
    const locker = this.lockers.get(id);
    if (locker) {
      locker.status = status;
    }
  }

  savePackage(pkg: Package): void {
    this.packagesByLocker.set(pkg.lockerId, pkg);
    this.pickupCodes.add(pkg.pickupCode);
  }

  getPackageByLocker(lockerId: string): Package | undefined {
    return this.packagesByLocker.get(lockerId);
  }

  deletePackageByLocker(lockerId: string): Package | undefined {
    const pkg = this.packagesByLocker.get(lockerId);
    if (pkg) {
      this.packagesByLocker.delete(lockerId);
      this.pickupCodes.delete(pkg.pickupCode);
    }
    return pkg;
  }

  hasPickupCode(code: string): boolean {
    return this.pickupCodes.has(code);
  }
}
