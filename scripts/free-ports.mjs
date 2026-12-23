/* global console, process */
/**
 * Frees the local dev ports (SERVER_PORT from .env, default 4000, plus
 * 5173 and 5174) by stopping processes LISTENING on them - but ONLY when
 * the process is node. Non-node processes are reported and left alone.
 *
 * Run it manually when a stale dev server holds a port:
 *   npm run free-ports
 * It is never run automatically as part of `npm run dev`.
 *
 * Windows: netstat -ano (find LISTENING pid) + tasklist (name) + taskkill /F.
 * macOS/Linux: lsof -ti (find LISTENING pid) + ps (name) + kill.
 * Node built-ins only; no external packages.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function parsePort(value) {
  const cleaned = String(value ?? "")
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
  const port = Number.parseInt(cleaned, 10);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : null;
}

function serverPortFromEnvFile() {
  try {
    const text = readFileSync(path.join(root, ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*SERVER_PORT\s*=\s*(\S+)\s*$/);
      if (match) return parsePort(match[1]);
    }
  } catch {
    return null;
  }
  return null;
}

const serverPort = serverPortFromEnvFile() ?? parsePort(process.env.SERVER_PORT) ?? 4000;
const ports = [...new Set([serverPort, 5173, 5174])];

function run(command, args) {
  try {
    return execFileSync(command, args, { encoding: "utf8", windowsHide: true });
  } catch (error) {
    // Tools such as lsof exit non-zero when nothing matches; their stdout
    // (already printed pids, if any) is still what we need.
    return typeof error?.stdout === "string" ? error.stdout : "";
  }
}

function toPids(text) {
  return [
    ...new Set(
      text
        .split(/\s+/)
        .map((token) => Number.parseInt(token, 10))
        .filter((pid) => Number.isInteger(pid) && pid > 0)
    )
  ];
}

/* Windows ------------------------------------------------------------------ */

function listeningPidsWindows(port) {
  const output = run("netstat", ["-ano"]);
  const pids = new Set();
  for (const line of output.split(/\r?\n/)) {
    if (!/LISTENING/i.test(line)) continue;
    const parts = line.trim().split(/\s+/);
    const localAddress = parts[1] ?? "";
    const pid = Number.parseInt(parts.at(-1) ?? "", 10);
    if (localAddress.endsWith(`:${port}`) && Number.isInteger(pid) && pid > 0) {
      pids.add(pid);
    }
  }
  return [...pids];
}

function processNameWindows(pid) {
  const output = run("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"]);
  const match = output.match(/^"([^"]+)"/m);
  return match ? match[1].replace(/\.exe$/i, "").toLowerCase() : "";
}

function killWindows(pid) {
  try {
    execFileSync("taskkill", ["/F", "/PID", String(pid)], {
      encoding: "utf8",
      windowsHide: true,
      stdio: "pipe"
    });
    return true;
  } catch {
    return false;
  }
}

/* macOS / Linux ------------------------------------------------------------ */

function listeningPidsPosix(port) {
  return toPids(run("lsof", ["-ti", `:${port}`, "-sTCP:LISTEN"]));
}

function isNodePosix(pid) {
  const output = run("ps", ["-p", String(pid), "-o", "comm="]).trim();
  const firstToken = output.split(/\s+/)[0] ?? "";
  const base = firstToken.replace(/\\/g, "/").split("/").pop() ?? "";
  return base.toLowerCase().replace(/\.exe$/i, "") === "node";
}

function killPosix(pid) {
  try {
    execFileSync("kill", [String(pid)], { encoding: "utf8", windowsHide: true, stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

/* Main --------------------------------------------------------------------- */

for (const port of ports) {
  const isWindows = process.platform === "win32";
  const pids = isWindows ? listeningPidsWindows(port) : listeningPidsPosix(port);
  const stopped = [];
  const failed = [];
  const skipped = [];

  for (const pid of pids) {
    if (pid === process.pid) continue;
    const isNode = isWindows ? processNameWindows(pid) === "node" : isNodePosix(pid);
    if (!isNode) {
      skipped.push(pid);
      continue;
    }
    const killed = isWindows ? killWindows(pid) : killPosix(pid);
    if (killed) stopped.push(pid);
    else failed.push(pid);
  }

  if (stopped.length === 1) {
    console.log(`Port ${port}: stopped node (PID ${stopped[0]})`);
  } else if (stopped.length > 1) {
    console.log(`Port ${port}: stopped node (PIDs ${stopped.join(", ")})`);
  } else if (failed.length > 0) {
    console.log(`Port ${port}: could not stop node (PID ${failed.join(", ")})`);
  } else if (skipped.length > 0) {
    console.log(
      `Port ${port}: in use by a non-node process (PID ${skipped.join(", ")}) - leaving it alone`
    );
  } else {
    console.log(`Port ${port}: free`);
  }
}
