import { randomUUID } from "node:crypto";
import type { Locker, LockerSize } from "@plm/shared";
import type { MemoryStore } from "../store/memoryStore.js";
import { SIZE_RANK } from "./sizes.js";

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
    this.store.saveLocker(locker);
    return locker;
  }

  listLockers(): Locker[] {
    return this.store.listLockers();
  }

  getLocker(id: string): Locker | undefined {
    return this.store.getLocker(id);
  }

  findSmallestAvailableLocker(packageSize: LockerSize): Locker | null {
    const packageRank = SIZE_RANK[packageSize];
    const candidates = this.store
      .listLockers()
      .filter(
        (locker) => locker.status === "AVAILABLE" && SIZE_RANK[locker.size] >= packageRank,
      );
    candidates.sort((a, b) => SIZE_RANK[a.size] - SIZE_RANK[b.size] || a.id.localeCompare(b.id));
    return candidates[0] ?? null;
  }

  reserveLocker(id: string): void {
    const locker = this.store.getLocker(id);
    if (!locker) {
      throw new LockerNotFoundError();
    }
    if (locker.status !== "AVAILABLE") {
      throw new LockerNotAvailableError();
    }
    this.store.updateLockerStatus(id, "OCCUPIED");
  }

  releaseLocker(id: string): void {
    const locker = this.store.getLocker(id);
    if (!locker) {
      throw new LockerNotFoundError();
    }
    if (locker.status !== "OCCUPIED") {
      throw new LockerNotOccupiedError();
    }
    this.store.updateLockerStatus(id, "AVAILABLE");
  }
}
