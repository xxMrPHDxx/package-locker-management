import type { Locker, Package } from "@plm/shared";

export class MemoryStore {
  readonly lockers = new Map<string, Locker>();
  readonly packagesByLocker = new Map<string, Package>();
  readonly pickupCodes = new Set<string>();
}
