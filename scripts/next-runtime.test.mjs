import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rmdir, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { acquireRuntimeLock, assertPortFree, portIsOpen, runtimeOptions, runtimeUrls } from "./next-runtime.mjs";

test("production and development use explicit ports and the default all-interface binding", () => {
  assert.deepEqual(runtimeOptions("start", [], {}).nextArgs, ["start", "--port", "3000"]);
  assert.deepEqual(runtimeOptions("dev", [], {}).nextArgs, ["dev", "--port", "3000"]);
  assert.deepEqual(runtimeOptions("build", [], {}).nextArgs, ["build"]);
});

test("startup advertises localhost and LAN addresses instead of wildcard bind addresses", () => {
  const interfaces = {
    loopback: [{ address: "127.0.0.1", family: "IPv4", internal: true }],
    ethernet: [
      { address: "192.168.3.13", family: "IPv4", internal: false },
      { address: "fe80::1234", family: "IPv6", internal: false },
    ],
    duplicate: [{ address: "192.168.3.13", family: "IPv4", internal: false }],
  };
  for (const hostname of [undefined, "::", "0.0.0.0"]) {
    assert.deepEqual(runtimeUrls({ hostname, port: 3000 }, interfaces), ["http://localhost:3000", "http://192.168.3.13:3000"]);
  }
  assert.deepEqual(runtimeUrls({ hostname: "127.0.0.1", port: 3100 }, interfaces), ["http://127.0.0.1:3100"]);
  assert.deepEqual(runtimeUrls({ hostname: "::1", port: 3100 }, interfaces), ["http://[::1]:3100"]);
  assert.deepEqual(runtimeUrls({ port: 3000 }, {}), ["http://localhost:3000"]);
});

test("the default Node binding accepts IPv4 and IPv6 through one listener", async (t) => {
  const server = net.createServer((socket) => socket.end());
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, resolve);
  });
  try {
    const { address, port } = server.address();
    assert.equal(await portIsOpen("127.0.0.1", port), true);
    if (address === "::") assert.equal(await portIsOpen("::1", port), true);
    else t.diagnostic("IPv6 unavailable; Node selected IPv4 binding");
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("CLI and environment overrides are preserved and invalid values fail early", () => {
  assert.deepEqual(runtimeOptions("start", ["-p", "4100", "-H", "0.0.0.0"], {}).nextArgs,
    ["start", "-p", "4100", "-H", "0.0.0.0"]);
  assert.equal(runtimeOptions("start", ["--port=4101"], { PORT: "4200" }).port, 4101);
  assert.equal(runtimeOptions("dev", [], { PORT: "4200" }).port, 4200);
  assert.throws(() => runtimeOptions("start", ["--port", "0"], {}), /Port/);
  assert.throws(() => runtimeOptions("start", ["--hostname"], {}), /belum diisi/);
});

for (const host of ["127.0.0.1", "::1"]) {
  test("an occupied " + host + " listener blocks startup and build", async (t) => {
    const server = net.createServer((socket) => socket.end());
    try {
      await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen({ host, port: 0, ipv6Only: host === "::1" }, resolve);
      });
    } catch (error) {
      if (host === "::1" && ["EAFNOSUPPORT", "EADDRNOTAVAIL"].includes(error.code)) {
        t.skip("IPv6 is unavailable on this host");
        return;
      }
      throw error;
    }
    const port = server.address().port;
    try {
      assert.equal(await portIsOpen(host, port), true);
      await assert.rejects(assertPortFree(port), /masih digunakan/);
    } finally {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
    assert.equal(await portIsOpen(host, port), false);
  });
}

test("one workspace cannot start or build again until its active command releases the lock", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "mingpromo-runtime-test-"));
  const lockFile = path.join(dir, "workspace.lock");
  let release;
  try {
    release = await acquireRuntimeLock(lockFile, { mode: "start", port: 3000 });
    await assert.rejects(acquireRuntimeLock(lockFile, { mode: "build", port: 3000 }), /Project masih menjalankan start/);
    await release();
    release = await acquireRuntimeLock(lockFile, { mode: "build", port: 3000 });
  } finally {
    if (release) await release();
    await rmdir(dir);
  }
});

test("a lock left by an exited process is recovered automatically", async () => {
  const finished = spawnSync(process.execPath, ["-e", ""], { windowsHide: true });
  assert.equal(finished.status, 0);
  const dir = await mkdtemp(path.join(os.tmpdir(), "mingpromo-runtime-test-"));
  const lockFile = path.join(dir, "workspace.lock");
  let release;
  try {
    await writeFile(lockFile, JSON.stringify({ pid: finished.pid, mode: "start" }));
    release = await acquireRuntimeLock(lockFile, { mode: "start", port: 3000 });
  } finally {
    if (release) await release();
    await rmdir(dir);
  }
});
