import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/http/app.js";
import { seedLockers } from "../src/http/seed.js";
import { MemoryStore } from "../src/store/memoryStore.js";
import { LockerService } from "../src/domain/lockerService.js";
import { PackageService, NoLockerAvailableError } from "../src/domain/packageService.js";
import { defaultConfig } from "../src/config.js";
import type { Locker, LockerSize } from "@plm/shared";

const SMALL: LockerSize = "SMALL";
const MEDIUM: LockerSize = "MEDIUM";
const LARGE: LockerSize = "LARGE";

describe("Concurrency", () => {
  it("assigns each locker to exactly one package under burst of store requests", async () => {
    const { app } = makeApp();
    await request(app).post("/packages/store").send({ size: LARGE }).expect(201);

    const results = await Promise.all(
      Array.from({ length: 9 }, () =>
        request(app).post("/packages/store").send({ size: SMALL }),
      ),
    );

    const successes = results.filter((r) => r.status === 201);
    const failures = results.filter((r) => r.status === 409);
    expect(successes.length + failures.length).toBe(9);
    expect(successes.length).toBe(8);
    expect(failures.length).toBe(1);

    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    const occupied = lockers.filter((l) => l.status === "OCCUPIED");
    expect(occupied.length).toBe(9);

    const lockerIds = successes.map((r) => r.body.lockerId as string);
    expect(new Set(lockerIds).size).toBe(lockerIds.length);
    expect(failures.every((r) => r.body.error)).toBe(true);
  });

  it("never double-assigns a locker across many requests", async () => {
    const { app } = makeApp();
    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    const fitCount = lockers.filter((l) => l.status === "AVAILABLE").length;

    const results = await Promise.all(
      Array.from({ length: fitCount * 5 }, () =>
        request(app).post("/packages/store").send({ size: SMALL }),
      ),
    );

    const successes = results.filter((r) => r.status === 201);
    const lockerIds = new Set(successes.map((r) => r.body.lockerId as string));
    expect(lockerIds.size).toBe(successes.length);
    expect(successes.length).toBe(fitCount);
    expect(results.filter((r) => r.status === 409).length).toBe(fitCount * 4);

    const after = (await request(app).get("/lockers").expect(200)).body as Locker[];
    const occupied = after.filter((l) => l.status === "OCCUPIED");
    expect(occupied.length).toBe(fitCount);
  });

  it("keeps availability correct when stores and retrievals interleave", async () => {
    const { app } = makeApp();
    const stored = (
      await request(app)
        .post("/packages/store")
        .send({ size: MEDIUM })
        .expect(201)
    ).body;

    const [retrieved] = await Promise.all([
      request(app)
        .post("/packages/retrieve")
        .send({ lockerId: stored.lockerId, pickupCode: stored.pickupCode })
        .expect(200),
      request(app).post("/packages/store").send({ size: MEDIUM }).expect(201),
    ]);

    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    const occupied = lockers.filter((l) => l.status === "OCCUPIED");
    expect(occupied.length).toBe(1);
    const rerun = await request(app)
      .post("/packages/retrieve")
      .send({ lockerId: stored.lockerId, pickupCode: stored.pickupCode });
    expect([400, 404]).toContain(rerun.status);
    expect(rerun.body.error).toBeDefined();
    expect(retrieved.body.packageId).toBeDefined();
  });

  it("service layer stays consistent under high-volume burst", () => {
    const store = new MemoryStore();
    const lockerService = new LockerService(store);
    for (let i = 0; i < 10; i++) {
      lockerService.createLocker(i % 2 === 0 ? SMALL : MEDIUM);
    }
    const packageService = new PackageService(store, lockerService, defaultConfig());

    const successes: string[] = [];
    let failures = 0;
    for (let i = 0; i < 1000; i++) {
      try {
        successes.push(packageService.storePackage(SMALL).lockerId);
      } catch (err) {
        if (err instanceof NoLockerAvailableError) {
          failures++;
        } else {
          throw err;
        }
      }
    }

    const unique = new Set(successes);
    expect(unique.size).toBe(successes.length);
    const occupied = [...store.lockers.values()].filter((l) => l.status === "OCCUPIED").length;
    expect(occupied).toBe(Math.min(successes.length, 10));
    expect(successes.length + failures).toBe(1000);
  });
});

function makeApp() {
  const store = new MemoryStore();
  seedLockers(store);
  const app = createApp({ store, config: defaultConfig() });
  return { app, store };
}
