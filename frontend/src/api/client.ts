import type {
  Locker,
  LockerSize,
  RetrieveRequest,
  RetrieveResult,
  StoreRequest,
  StoreResult,
} from "@plm/shared";

const BASE = "/api";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function listLockers(): Promise<Locker[]> {
  return fetch(`${BASE}/lockers`).then((res) => handle<Locker[]>(res));
}

export function createLocker(size: LockerSize): Promise<Locker> {
  return fetch(`${BASE}/lockers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ size } satisfies StoreRequest),
  }).then((res) => handle<Locker>(res));
}

export function storePackage(size: LockerSize): Promise<StoreResult> {
  return fetch(`${BASE}/packages/store`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ size }),
  }).then((res) => handle<StoreResult>(res));
}

export function retrievePackage(req: RetrieveRequest): Promise<RetrieveResult> {
  return fetch(`${BASE}/packages/retrieve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  }).then((res) => handle<RetrieveResult>(res));
}
