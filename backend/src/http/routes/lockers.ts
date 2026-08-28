import { Router } from "express";
import { z } from "zod";
import type { LockerService } from "../../domain/lockerService.js";
import { LOCKER_SIZES } from "../seed.js";

const createLockerSchema = z.object({
  size: z.enum(LOCKER_SIZES),
});

export function lockersRouter(lockerService: LockerService): Router {
  const router = Router();

  router.post("/", (req, res) => {
    const { size } = createLockerSchema.parse(req.body);
    res.status(201).json(lockerService.createLocker(size));
  });

  router.get("/", (_req, res) => {
    res.json(lockerService.listLockers());
  });

  return router;
}
