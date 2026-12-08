import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, open, readFile, stat, unlink } from "node:fs/promises";
import { createRequire } from "node:module";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

function optionValue(args, long, short) {
  const index = args.findIndex((value) => value === long || value === short || value.startsWith(long + "="));
  if (index === -1) return undefined;
  const value = args[index];
  if (value.startsWith(long + "=")) return value.slice(long.length + 1);
  if (!args[index + 1] || args[index + 1].startsWith("-")) throw new Error("Nilai " + long + " belum diisi.");
  return args[index + 1];
}

export function runtimeOptions(mode, args = [], env = process.env) {
  if (!["dev", "build", "start"].includes(mode)) throw new Error("Mode harus dev, build, atau start.");
  const selectedPort = mode === "build" ? undefined : optionValue(args, "--port", "-p");
  const port = Number(selectedPort ?? env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Port harus berada di antara 1 dan 65535.");
  const hostname = mode === "build" ? undefined : optionValue(args, "--hostname", "-H");
  const nextArgs = [mode, ...args];
  if (mode !== "build") {
    if (selectedPort === undefined) nextArgs.push("--port", String(port));
    // Let Next/Node bind all interfaces by default and advertise a usable local URL.
  }
  return { mode, port, hostname, nextArgs };
}

export function runtimeUrls({ hostname, port }, interfaces = os.networkInterfaces()) {
  const url = (host) => "http://" + (net.isIP(host) === 6 ? "[" + host + "]" : host) + ":" + port;
  if (hostname && !["::", "0.0.0.0"].includes(hostname)) return [url(hostname)];
  const lanHosts = Object.values(interfaces).flatMap((entries) => entries ?? [])
    .filter((entry) => !entry.internal && entry.family === "IPv4")
    .map((entry) => entry.address);
  return [url("localhost"), ...[...new Set(lanHosts)].map(url)];
}

export function portIsOpen(host, port) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    const finish = (error, occupied) => {
      socket.destroy();
      if (error) reject(error);
      else resolve(occupied);
    };
    socket.once("connect", () => finish(null, true));
    socket.once("error", (error) => {
      if (["ECONNREFUSED", "EADDRNOTAVAIL", "ENETUNREACH", "EHOSTUNREACH", "EAFNOSUPPORT"].includes(error.code)) {
        finish(null, false);
      } else {
        finish(error);
      }
    });
    socket.setTimeout(1500, () => finish(new Error("Pemeriksaan port " + host + ":" + port + " timeout.")));
  });
}

export async function assertPortFree(port) {
  const hosts = ["127.0.0.1", "::1"];
  const checks = await Promise.all(hosts.map((host) => portIsOpen(host, port)));
  const occupied = hosts.filter((_, index) => checks[index]);
  if (occupied.length) {
    throw new Error("Port " + port + " masih digunakan (" + occupied.join(", ") + "). Hentikan server yang aktif dengan Ctrl+C sebelum build atau startup lagi.");
  }
}

function processAlive(pid) {
  if (!Number.isInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code === "ESRCH") return false;
    if (error.code === "EPERM") return true;
    throw error;
  }
}

export async function acquireRuntimeLock(lockFile, metadata) {
  await mkdir(path.dirname(lockFile), { recursive: true });
  for (let attempt = 0; attempt < 3; attempt++) {
    let handle;
    try {
      handle = await open(lockFile, "wx");
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      let owner;
      try {
        owner = JSON.parse(await readFile(lockFile, "utf8"));
      } catch (readError) {
        if (readError.code === "ENOENT") continue;
        throw new Error("Pengunci server sedang dibuat atau tidak valid: " + lockFile + ". Coba ulang setelah proses lain selesai.");
      }
      if (processAlive(owner.pid)) {
        throw new Error("Project masih menjalankan " + owner.mode + " (PID " + owner.pid + "). Hentikan proses tersebut dengan Ctrl+C sebelum menjalankan perintah lain.");
      }
      // Only remove this workspace's stale metadata; never terminate a process.
      try { await unlink(lockFile); } catch (unlinkError) { if (unlinkError.code !== "ENOENT") throw unlinkError; }
      continue;
    }

    const owner = { ...metadata, pid: process.pid, startedAt: new Date().toISOString() };
    try { await handle.writeFile(JSON.stringify(owner)); } finally { await handle.close(); }
    return async () => {
      try {
        const current = JSON.parse(await readFile(lockFile, "utf8"));
        if (current.pid === owner.pid && current.startedAt === owner.startedAt) await unlink(lockFile);
      } catch (error) {
        if (error.code !== "ENOENT") console.error("[mingpromo] Gagal melepaskan pengunci:", error.message);
      }
    };
  }
  throw new Error("Project sedang dipakai oleh proses lain. Coba ulang setelah proses tersebut selesai.");
}

async function runNext(args) {
  const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), ...args], {
    cwd: projectRoot,
    env: process.env,
    stdio: "inherit",
    windowsHide: true,
  });
  const interrupt = () => child.kill("SIGINT");
  const terminate = () => child.kill("SIGTERM");
  process.on("SIGINT", interrupt);
  process.on("SIGTERM", terminate);
  try {
    return await new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
    });
  } finally {
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", terminate);
  }
}

export async function main(mode, args = []) {
  const options = runtimeOptions(mode, args);
  const key = createHash("sha256").update(process.platform === "win32" ? projectRoot.toLowerCase() : projectRoot).digest("hex").slice(0, 20);
  const release = await acquireRuntimeLock(path.join(os.tmpdir(), "mingpromo-runtime", key + ".lock"), {
    mode, port: options.port, projectRoot,
  });
  try {
    await assertPortFree(options.port);
    if (mode === "build" && options.port !== 3000) await assertPortFree(3000);
    if (mode === "start") {
      try {
        await readFile(path.join(projectRoot, ".next", "BUILD_ID"), "utf8");
        if (!(await stat(path.join(projectRoot, ".next", "static"))).isDirectory()) throw new Error("Missing static assets");
      } catch {
        throw new Error("Build produksi belum lengkap. Jalankan npm run build sebelum npm run start.");
      }
    }
    if (mode === "build") {
      console.log("[mingpromo] build: memastikan tidak ada server aktif sebelum mengganti build.");
    } else {
      console.log("[mingpromo] " + mode + ": satu proses untuk workspace ini.");
      for (const url of runtimeUrls(options)) console.log("[mingpromo] Buka: " + url);
    }
    return await runNext(options.nextArgs);
  } finally {
    await release();
  }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    process.exitCode = await main(process.argv[2], process.argv.slice(3));
  } catch (error) {
    console.error("[mingpromo] " + error.message);
    process.exitCode = 1;
  }
}
