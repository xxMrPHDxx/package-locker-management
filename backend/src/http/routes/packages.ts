import { Router } from "express";
import { z } from "zod";
import type { PackageService } from "../../domain/packageService.js";
import { LOCKER_SIZES } from "../seed.js";

const storeSchema = z.object({
  size: z.enum(LOCKER_SIZES),
});

const retrieveSchema = z.object({
  lockerId: z.string().min(1),
  pickupCode: z.string().min(1),
});

export function packagesRouter(packageService: PackageService): Router {
  const router = Router();

  router.post("/store", (req, res) => {
    const { size } = storeSchema.parse(req.body);
    const result = packageService.storePackage(size);
    res.status(201).json(result);
  });

  router.post("/retrieve", (req, res) => {
    const { lockerId, pickupCode } = retrieveSchema.parse(req.body);
    const result = packageService.retrievePackage(lockerId, pickupCode);
    res.json(result);
  });

  return router;
}
