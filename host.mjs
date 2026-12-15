import fs from "node:fs";
const manifest = {
  project_id: "appgprj_6b2149ac5b6c8191ac87b2aa16c2166e",
  r2: "BUCKET",
  d1: null,
};
fs.writeFileSync(".openai/hosting.json", JSON.stringify(manifest));
fs.renameSync("dist", "client-temp");
fs.mkdirSync("dist/server", { recursive: true });
fs.renameSync("client-temp", "dist/client");
fs.copyFileSync("worker.mjs", "dist/server/index.js");
fs.mkdirSync("dist/.openai", { recursive: true });
fs.copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
