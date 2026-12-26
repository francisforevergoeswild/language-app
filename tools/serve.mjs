// Shows the app on this computer. It only ever hands out files of the app itself.
//
//   node tools/serve.mjs            http://localhost:4173, for this computer only
//   node tools/serve.mjs --wifi     also for phones in the same home network, and prints the address
//   node tools/serve.mjs --port 5000

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const ROOT = resolve(import.meta.dirname, "..");
const KINDS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
};

// The file for an address, or null when the address leads out of the app or to a hidden file.
export function fileFor(address, root = ROOT) {
  let name;
  try {
    name = decodeURIComponent(address.split(/[?#]/)[0]);
  } catch {
    return null;
  }
  if (/[\0\\:]/.test(name) || name.split("/").some((part) => part.startsWith("."))) return null;
  const file = resolve(root, `.${name.endsWith("/") ? `${name}index.html` : name}`);
  return file.startsWith(root + sep) && KINDS[extname(file)] ? file : null;
}

// Where a phone finds this computer in the home network.
export const homeAddresses = (cards, port) => Object.values(cards).flat()
  .filter((card) => card.family === "IPv4" && !card.internal).map((card) => `http://${card.address}:${port}/`);

export const listenOn = ({ wifi = false } = {}) => (wifi ? "0.0.0.0" : "localhost");

export const server = () => createServer(async (request, reply) => {
  const file = ["GET", "HEAD"].includes(request.method) ? fileFor(request.url) : null;
  try {
    if (!file || !(await stat(file)).isFile()) throw new Error("not here");
    const content = await readFile(file);
    reply.writeHead(200, { "Content-Type": KINDS[extname(file)], "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    reply.end(request.method === "HEAD" ? undefined : content);
  } catch {
    reply.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    reply.end("This file is not here.");
  }
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values: { wifi, port } } = parseArgs({ options: { wifi: { type: "boolean", default: false }, port: { type: "string", default: "4173" } } });
  const one = server();
  one.on("error", (error) => {
    console.error(error.code === "EADDRINUSE" ? `Port ${port} is taken. Try another one: node tools/serve.mjs --port 5000` : error.message);
    process.exitCode = 1;
  });
  one.listen(Number(port), listenOn({ wifi }), () => {
    console.log(`On this computer: http://localhost:${port}/`);
    if (wifi) {
      for (const address of homeAddresses(networkInterfaces(), port)) console.log(`On a phone in the same Wi-Fi: ${address}`);
      console.log("Everybody in this network can open it now. Stop it with Ctrl and C.");
    }
  });
}
