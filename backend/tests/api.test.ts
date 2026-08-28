import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/http/app.js";
import { seedLockers } from "../src/http/seed.js";
import { MemoryStore } from "../src/store/memoryStore.js";
import { defaultConfig } from "../src/config.js";
import type { Locker, LockerSize } from "@plm/shared";

function makeApp(now?: () => number) {
  const store = new MemoryStore();
  seedLockers(store);
  const app = createApp({ store, config: defaultConfig(), now });
  return { app, store };
}

const SMALL: LockerSize = "SMALL";
const MEDIUM: LockerSize = "MEDIUM";
const LARGE: LockerSize = "LARGE";

describe("API", () => {
  it("creates a locker", async () => {
    const { app } = makeApp();
    const res = await request(app).post("/lockers").send({ size: SMALL }).expect(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.size).toBe(SMALL);
    expect(res.body.status).toBe("AVAILABLE");
  });

  it("rejects invalid locker size", async () => {
    const { app } = makeApp();
    await request(app).post("/lockers").send({ size: "HUGE" }).expect(400);
  });

  it("lists lockers with availability status", async () => {
    const { app, store } = makeApp();
    const res = await request(app).get("/lockers").expect(200);
    const lockers = res.body as Locker[];
    expect(lockers.length).toBe(store.lockers.size);
    expect(lockers.every((l) => ["AVAILABLE", "OCCUPIED"].includes(l.status))).toBe(true);
  });

  it("stores a package and returns locker id + pickup code", async () => {
    const { app } = makeApp();
    const res = await request(app).post("/packages/store").send({ size: SMALL }).expect(201);
    expect(res.body.lockerId).toBeDefined();
    expect(res.body.pickupCode).toMatch(/^[A-Z2-9]{6}$/);
    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    const used = lockers.find((l) => l.id === res.body.lockerId);
    expect(used?.status).toBe("OCCUPIED");
  });

  it("assigns smallest fitting locker", async () => {
    const { app } = makeApp();
    const res = await request(app).post("/packages/store").send({ size: MEDIUM }).expect(201);
    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    const used = lockers.find((l) => l.id === res.body.lockerId);
    expect(used?.size).toBe(MEDIUM);
  });

  it("returns 409 when no suitable locker available", async () => {
    const { app } = makeApp();
    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    for (let i = 0; i < lockers.length; i++) {
      await request(app).post("/packages/store").send({ size: SMALL }).expect(201);
    }
    const res = await request(app).post("/packages/store").send({ size: SMALL }).expect(409);
    expect(res.body.error).toContain("No suitable locker");
  });

  it("retrieves package and releases locker", async () => {
    const T0 = 1_700_000_000_000;
    const { app } = makeApp(() => T0);
    const stored = (await request(app).post("/packages/store").send({ size: SMALL }).expect(201))
      .body;
    const res = await request(app)
      .post("/packages/retrieve")
      .send({ lockerId: stored.lockerId, pickupCode: stored.pickupCode })
      .expect(200);
    expect(res.body.storageCharge).toBe(0);
    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    expect(lockers.find((l) => l.id === stored.lockerId)?.status).toBe("AVAILABLE");
  });

  it("charges storage fee on retrieval after delay", async () => {
    const DAY_MS = 24 * 60 * 60 * 1000;
    let now = 1_700_000_000_000;
    const { app } = makeApp(() => now);
    const stored = (await request(app).post("/packages/store").send({ size: SMALL }).expect(201))
      .body;
    now += 6 * DAY_MS;
    const res = await request(app)
      .post("/packages/retrieve")
      .send({ lockerId: stored.lockerId, pickupCode: stored.pickupCode })
      .expect(200);
    expect(res.body.storageCharge).toBe(7);
  });

  it("returns 400 for wrong pickup code", async () => {
    const { app } = makeApp();
    const stored = (await request(app).post("/packages/store").send({ size: SMALL }).expect(201))
      .body;
    await request(app)
      .post("/packages/retrieve")
      .send({ lockerId: stored.lockerId, pickupCode: "NOPE00" })
      .expect(400);
  });

  it("returns 404 for unknown locker", async () => {
    const { app } = makeApp();
    await request(app)
      .post("/packages/retrieve")
      .send({ lockerId: "missing", pickupCode: "ABC123" })
      .expect(404);
  });

  it("returns 404 for empty locker", async () => {
    const { app } = makeApp();
    const lockers = (await request(app).get("/lockers").expect(200)).body as Locker[];
    await request(app)
      .post("/packages/retrieve")
      .send({ lockerId: lockers[0].id, pickupCode: "ABC123" })
      .expect(404);
  });

  it("returns 404 for unknown route", async () => {
    const { app } = makeApp();
    await request(app).get("/nope").expect(404);
  });

  it("reports health status", async () => {
    const { app } = makeApp();
    const res = await request(app).get("/health").expect(200);
    expect(res.body.status).toBe("ok");
  });

  it("returns 400 for malformed JSON body", async () => {
    const { app } = makeApp();
    const res = await request(app)
      .post("/packages/store")
      .set("Content-Type", "application/json")
      .send('{"size":')
      .expect(400);
    expect(res.body.error).toContain("Malformed JSON");
  });

  it("handles missing required fields", async () => {
    const { app } = makeApp();
    await request(app).post("/packages/retrieve").send({ lockerId: "x" }).expect(400);
    await request(app).post("/packages/store").send({}).expect(400);
  });
});
