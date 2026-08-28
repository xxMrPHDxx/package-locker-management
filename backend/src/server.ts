import { defaultConfig } from "./config.js";
import { MemoryStore } from "./store/memoryStore.js";
import { createApp } from "./http/app.js";
import { seedLockers } from "./http/seed.js";

const PORT = Number(process.env.PORT ?? 3001);

const store = new MemoryStore();
seedLockers(store);
const app = createApp({ store, config: defaultConfig() });

app.listen(PORT, () => {
  console.log(`Package Locker API listening on http://localhost:${PORT}`);
});
