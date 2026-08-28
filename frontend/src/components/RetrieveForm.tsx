import { useState } from "react";
import type { RetrieveResult } from "@plm/shared";
import { retrievePackage } from "../api/client";
import { sizeLabel } from "../constants";

interface Props {
  onRetrieved: () => void;
}

export function RetrieveForm({ onRetrieved }: Props) {
  const [lockerId, setLockerId] = useState("");
  const [pickupCode, setPickupCode] = useState("");
  const [result, setResult] = useState<RetrieveResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await retrievePackage({ lockerId, pickupCode });
      setResult(res);
      onRetrieved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Customer - Retrieve Package</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Locker ID
          <input
            value={lockerId}
            onChange={(e) => setLockerId(e.target.value)}
            placeholder="Locker identifier"
          />
        </label>
        <label>
          Pickup code
          <input
            value={pickupCode}
            onChange={(e) => setPickupCode(e.target.value)}
            placeholder="Code from notification"
          />
        </label>
        <button type="submit" disabled={busy || !lockerId || !pickupCode}>
          {busy ? "Retrieving..." : "Retrieve package"}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {result && (
        <div className="success">
          <p>Locker opened, package retrieved.</p>
          <p>
            Package: <strong>{result.size}</strong> ({sizeLabel(result.size)})
          </p>
          <p>
            Storage charge: <strong>{result.storageCharge} units</strong>
          </p>
        </div>
      )}
    </section>
  );
}
