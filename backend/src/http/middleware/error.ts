import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import {
  InvalidPickupCodeError,
  NoLockerAvailableError,
  NoPackageInLockerError,
} from "../../domain/packageService.js";
import { LockerNotFoundError } from "../../domain/lockerService.js";

interface BodyParseError extends SyntaxError {
  status: number;
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "Not found" });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (isBodyParseError(err)) {
    res.status(400).json({ error: "Malformed JSON in request body" });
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

function isBodyParseError(err: unknown): err is BodyParseError {
  return err instanceof SyntaxError && (err as BodyParseError).status === 400;
}
