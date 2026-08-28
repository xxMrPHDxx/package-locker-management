import express from "express";
import type { Config } from "../config.js";
import type { MemoryStore } from "../store/memoryStore.js";
import { LockerService } from "../domain/lockerService.js";
import { PackageService } from "../domain/packageService.js";
import { lockersRouter } from "./routes/lockers.js";
import { packagesRouter } from "./routes/packages.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";

export interface AppDeps {
  store: MemoryStore;
  config: Config;
  now?: () => number;
}

export function createApp({ store, config, now }: AppDeps) {
  const lockerService = new LockerService(store);
  const packageService = new PackageService(store, lockerService, config, now);

  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/lockers", lockersRouter(lockerService));
  app.use("/packages", packagesRouter(packageService));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
