import { useState } from "react";
import { LockerBoard } from "./components/LockerBoard";
import { StoreForm } from "./components/StoreForm";
import { RetrieveForm } from "./components/RetrieveForm";

export function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main>
      <header>
        <h1>Package Locker Management</h1>
      </header>
      <div className="grid">
        <StoreForm onStored={() => setRefreshKey((k) => k + 1)} />
        <RetrieveForm onRetrieved={() => setRefreshKey((k) => k + 1)} />
      </div>
      <LockerBoard refreshKey={refreshKey} />
    </main>
  );
}
