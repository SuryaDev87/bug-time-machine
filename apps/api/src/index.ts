import { createApp } from "./app.js";

const app = createApp();
const PORT = Number(process.env.API_PORT) || 4001;

app.listen(PORT, () => {
  console.log(`Ingestion API running at http://localhost:${PORT}`);
});
