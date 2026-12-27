import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { once } from "node:events";
import { join } from "node:path";
import { createServer } from "node:net";

const host = "127.0.0.1";
const probe = createServer();
let port = 3000;
try {
  probe.listen(4317, host);
  await once(probe, "listening");
  await new Promise((resolve) => probe.close(resolve));
  port = 4317;
} catch {
  port = 3000;
}

const nextBin = join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const hasBuild = existsSync(join(process.cwd(), ".next", "BUILD_ID"));
const mode = hasBuild ? "start" : "dev";

const serverProc = spawn(
  process.execPath,
  [nextBin, mode, "-H", host, "-p", String(port)],
  { stdio: "inherit" }
);

const base = `http://${host}:${port}/`;
let ready = false;
for (let i = 0; i < 40; i++) {
  try {
    const check = await fetch(`${base}api/status`, { signal: AbortSignal.timeout(2000) });
    if (check.ok) {
      ready = true;
      break;
    }
  } catch {}
  await new Promise((r) => setTimeout(r, 250));
}
if (!ready) {
  serverProc.kill();
  throw Error("Local status check failed");
}
console.log("\nOpen this address in your browser if it does not open automatically:\n\n  " + base + "\n");
if (process.argv.includes("--check")) {
  serverProc.kill();
} else {
  const candidates = [
    process.env.ProgramFiles,
    process.env["ProgramFiles(x86)"],
    process.env.LOCALAPPDATA,
  ]
    .filter(Boolean)
    .flatMap((root) => [
      join(root, "Google", "Chrome", "Application", "chrome.exe"),
      join(root, "Microsoft", "Edge", "Application", "msedge.exe"),
    ]);
  const browser = candidates.find(existsSync) || "explorer.exe";
  const child = spawn(browser, [base], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.on("error", () => console.log("Copy the link above into Chrome."));
  child.unref();
}
