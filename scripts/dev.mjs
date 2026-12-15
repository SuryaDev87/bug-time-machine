// Starts the ingestion API, demo API and dashboard with one command.
// Usage: npm start (or npm run dev), then open http://localhost:3000
import { spawn } from "node:child_process";
import process from "node:process";

const tasks = [
  ["Ingestion API", "dev:api"],
  ["Demo API", "dev:demo"],
  ["Dashboard", "dev:dashboard"],
];

console.log("Starting Bug Time Machine...");
console.log("  Dashboard:    http://localhost:3000");
console.log("  Demo API:     http://localhost:4000 (POST /api/payment fails on purpose)");
console.log("  Ingestion API: http://localhost:4001");
console.log("Press Ctrl+C to stop everything.\n");

const children = tasks.map(([, script]) =>
  spawn("npm", ["run", script], {
    stdio: "inherit",
    shell: process.platform === "win32",
  }),
);

let stopping = false;

function stopAll() {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    child.kill();
  }
  process.exit(0);
}

process.on("SIGINT", stopAll);
process.on("SIGTERM", stopAll);

for (const child of children) {
  child.on("exit", (code) => {
    if (!stopping && code && code !== 0) {
      console.error(`A service stopped with exit code ${code}.`);
      stopAll();
    }
  });
}
