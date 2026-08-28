import { useEffect, useState } from "react";
import type { Locker, LockerSize } from "@plm/shared";
import { createLocker, listLockers } from "../api/client";
import { SIZES, sizeLabel } from "../constants";

interface Props {
  refreshKey: number;
}

export function LockerBoard({ refreshKey }: Props) {
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [newSize, setNewSize] = useState<LockerSize>("SMALL");
  const [adding, setAdding] = useState(false);

  async function refresh() {
    try {
      setLockers(await listLockers());
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    void refresh();
  }, [refreshKey]);

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    setAdding(true);
    setError(null);
    try {
      await createLocker(newSize);
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAdding(false);
    }
  }

  const small = lockers.filter((l) => l.size === "SMALL");
  const medium = lockers.filter((l) => l.size === "MEDIUM");
  const large = lockers.filter((l) => l.size === "LARGE");

  return (
    <section>
      <h2>Locker Station</h2>
      {error && <p className="error">{error}</p>}
      <div className="board">
        {[
          { label: "Small", items: small },
          { label: "Medium", items: medium },
          { label: "Large", items: large },
        ].map(({ label, items }) => (
          <div key={label} className="row">
            <span className="row-label">{label}</span>
            <div className="row-lockers">
              {items.map((locker) => (
                <div
                  key={locker.id}
                  className={`locker ${locker.status === "AVAILABLE" ? "free" : "busy"}`}
                  title={`${sizeLabel(locker.size)} locker`}
                >
                  {locker.status === "AVAILABLE" ? "OPEN" : "FULL"}
                </div>
              ))}
              {items.length === 0 && <span className="muted">None</span>}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={handleAdd} className="form add-locker">
        <label>
          Add locker
          <select value={newSize} onChange={(e) => setNewSize(e.target.value as LockerSize)}>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {sizeLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={adding}>
          {adding ? "Adding..." : "Add locker"}
        </button>
      </form>
    </section>
  );
}
