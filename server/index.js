import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { forwardRegistration } from "./registerHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, ".env"));

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || "127.0.0.1";
const MAX_BODY_BYTES = 64 * 1024;

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error("Request body too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });

    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "").split("?")[0];

  if (urlPath === "/health" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (
    urlPath !== "/api/register" &&
    urlPath !== "/.netlify/functions/register"
  ) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Not found." }));
    return;
  }

  const appsScriptUrl =
    process.env.APPS_SCRIPT_URL || process.env.VITE_APPS_SCRIPT_URL;

  try {
    const rawBody =
      req.method === "POST" ? await readRequestBody(req) : "";
    const result = await forwardRegistration({
      method: req.method,
      rawBody,
      appsScriptUrl,
    });

    res.writeHead(result.statusCode, result.headers);
    res.end(result.body);
  } catch (error) {
    const status = error.message === "Request body too large." ? 413 : 500;
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: false,
        error: error.message || "Internal server error.",
      })
    );
  }
});

server.listen(PORT, HOST, () => {
  console.log(`PaAC registration server listening on http://${HOST}:${PORT}`);
});
