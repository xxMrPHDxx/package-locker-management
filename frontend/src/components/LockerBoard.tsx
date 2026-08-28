import { useEffect, useState } from "react";
import type { Locker } from "@plm/shared";
import { listLockers } from "../api/client";
import { sizeLabel } from "../constants";

interface Props {
  refreshKey: number;
}

export function LockerBoard({ refreshKey }: Props) {
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listLockers()
      .then(setLockers)
      .catch((err: Error) => setError(err.message));
  }, [refreshKey]);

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
    </section>
  );
}
