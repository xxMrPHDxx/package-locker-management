import { useState } from "react";
import type { LockerSize, StoreResult } from "@plm/shared";
import { storePackage } from "../api/client";
import { SIZES, sizeLabel } from "../constants";

interface Props {
  onStored: () => void;
}

export function StoreForm({ onStored }: Props) {
  const [size, setSize] = useState<LockerSize>("SMALL");
  const [result, setResult] = useState<StoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await storePackage(size);
      setResult(res);
      onStored();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Delivery Agent - Store Package</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Package size
          <select value={size} onChange={(e) => setSize(e.target.value as LockerSize)}>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {sizeLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={busy}>
          {busy ? "Storing..." : "Store package"}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="success">
          <p>Package stored.</p>
          <p>
            Locker: <strong>{result.lockerId}</strong>
          </p>
          <p>
            Pickup code: <strong className="code">{result.pickupCode}</strong>
          </p>
          <p className="muted">Pickup code sent to customer via external notification (SMS/email).</p>
        </div>
      )}
    </section>
  );
}
