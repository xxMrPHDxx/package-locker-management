import { randomUUID } from "node:crypto";
import type { Locker, LockerSize } from "@plm/shared";
import type { MemoryStore } from "../store/memoryStore.js";

export const LOCKER_SIZES = ["SMALL", "MEDIUM", "LARGE"] as const;

const SEED_PLAN: LockerSize[] = [
  "SMALL", "SMALL", "SMALL", "SMALL",
  "MEDIUM", "MEDIUM", "MEDIUM",
  "LARGE", "LARGE",
];

export function seedLockers(store: MemoryStore): Locker[] {
  const lockers: Locker[] = [];
  for (const size of SEED_PLAN) {
    const locker: Locker = { id: randomUUID(), size, status: "AVAILABLE" };
    store.lockers.set(locker.id, locker);
    lockers.push(locker);
  }
  return lockers;
}
