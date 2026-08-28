import { randomUUID } from "node:crypto";
import type { Locker, LockerSize } from "@plm/shared";
import type { MemoryStore } from "../store/memoryStore.js";
import { SIZE_ORDER, SIZE_RANK } from "./sizes.js";

export class LockerNotFoundError extends Error {
  constructor() {
    super("Locker not found");
  }
}

export class LockerNotAvailableError extends Error {
  constructor() {
    super("Locker is occupied");
  }
}

export class LockerNotOccupiedError extends Error {
  constructor() {
    super("Locker is empty");
  }
}

export class LockerService {
  constructor(private readonly store: MemoryStore) {}

  createLocker(size: LockerSize): Locker {
    const locker: Locker = { id: randomUUID(), size, status: "AVAILABLE" };
    this.store.lockers.set(locker.id, locker);
    return locker;
  }

  listLockers(): Locker[] {
    return [...this.store.lockers.values()];
  }

  getLocker(id: string): Locker | undefined {
    return this.store.lockers.get(id);
  }

  findSmallestAvailableLocker(packageSize: LockerSize): Locker | null {
    const packageRank = SIZE_RANK[packageSize];
    const candidates = [...this.store.lockers.values()].filter(
      (locker) => locker.status === "AVAILABLE" && SIZE_RANK[locker.size] >= packageRank,
    );
    candidates.sort((a, b) => SIZE_RANK[a.size] - SIZE_RANK[b.size] || a.id.localeCompare(b.id));
    return candidates[0] ?? null;
  }

  reserveLocker(id: string): void {
    const locker = this.store.lockers.get(id);
    if (!locker) {
      throw new LockerNotFoundError();
    }
    if (locker.status !== "AVAILABLE") {
      throw new LockerNotAvailableError();
    }
    locker.status = "OCCUPIED";
  }

  releaseLocker(id: string): void {
    const locker = this.store.lockers.get(id);
    if (!locker) {
      throw new LockerNotFoundError();
    }
    if (locker.status !== "OCCUPIED") {
      throw new LockerNotOccupiedError();
    }
    locker.status = "AVAILABLE";
  }
}

export function sizeAtLeast(lockerSize: LockerSize, packageSize: LockerSize): boolean {
  return SIZE_RANK[lockerSize] >= SIZE_RANK[packageSize];
}

export { SIZE_ORDER };
