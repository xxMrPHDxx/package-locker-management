import type { FeeTiers } from "@plm/shared";

export interface Config {
  fee: FeeTiers;
  pickupCodeLength: number;
}

export const DAY_MS = 24 * 60 * 60 * 1000;

export function defaultConfig(): Config {
  return {
    fee: {
      baseRate: 1,
      tier1Days: 5,
      tier2Days: 5,
    },
    pickupCodeLength: 6,
  };
}
