import type { LockerSize } from "@plm/shared";

export const SIZE_RANK: Record<LockerSize, number> = {
  SMALL: 0,
  MEDIUM: 1,
  LARGE: 2,
};

export const SIZE_ORDER: LockerSize[] = ["SMALL", "MEDIUM", "LARGE"];
