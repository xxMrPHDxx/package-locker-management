export type LockerSize = "SMALL" | "MEDIUM" | "LARGE";

export type LockerStatus = "AVAILABLE" | "OCCUPIED";

export interface Locker {
  id: string;
  size: LockerSize;
  status: LockerStatus;
}

export interface Package {
  id: string;
  size: LockerSize;
  lockerId: string;
  pickupCode: string;
  storedAt: number;
}

export interface StoreResult {
  lockerId: string;
  pickupCode: string;
}

export interface StoreRequest {
  size: LockerSize;
}

export interface RetrieveRequest {
  lockerId: string;
  pickupCode: string;
}

export interface RetrieveResult {
  packageId: string;
  size: LockerSize;
  storedAt: number;
  storageCharge: number;
}

export interface FeeTiers {
  baseRate: number;
  tier1Days: number;
  tier2Days: number;
}
