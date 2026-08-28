import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import {
  InvalidPickupCodeError,
  NoLockerAvailableError,
  NoPackageInLockerError,
} from "../../domain/packageService.js";
import { LockerNotFoundError } from "../../domain/lockerService.js";

export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found" });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ error: "Invalid request body", details: err.issues });
    return;
  }
  if (err instanceof NoLockerAvailableError) {
    res.status(409).json({ error: err.message });
    return;
  }
  if (err instanceof InvalidPickupCodeError) {
    res.status(400).json({ error: err.message });
    return;
  }
  if (err instanceof NoPackageInLockerError) {
    res.status(404).json({ error: err.message });
    return;
  }
  if (err instanceof LockerNotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }
  res.status(500).json({ error: "Internal server error" });
}
