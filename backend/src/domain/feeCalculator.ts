import type { FeeTiers } from "@plm/shared";
import { DAY_MS } from "../config.js";

export function calculateStorageCharge(storedAt: number, now: number, fee: FeeTiers): number {
  if (now <= storedAt) {
    return 0;
  }
  const days = Math.ceil((now - storedAt) / DAY_MS);
  const tier1Days = Math.min(days, fee.tier1Days);
  const tier2Days = Math.max(0, Math.min(days - fee.tier1Days, fee.tier2Days));
  const tier3Days = Math.max(0, days - fee.tier1Days - fee.tier2Days);
  return tier1Days * fee.baseRate + tier2Days * fee.baseRate * 2 + tier3Days * fee.baseRate * 3;
}
