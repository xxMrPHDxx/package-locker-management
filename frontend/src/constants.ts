import type { LockerSize } from "@plm/shared";

export const SIZES: LockerSize[] = ["SMALL", "MEDIUM", "LARGE"];

export function sizeLabel(size: LockerSize): string {
  return size.charAt(0) + size.slice(1).toLowerCase();
}
