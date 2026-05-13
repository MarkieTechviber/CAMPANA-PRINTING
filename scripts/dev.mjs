import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import process from "node:process";

const isWindows = process.platform === "win32";
const phpCandidates = [
  process.env.PHP_BIN,
  "C:\\xampp\\php\\php.exe",
  "C:\\wamp64\\bin\\php\\php8.2.0\\php.exe",
  "php",
].filter(Boolean);

function commandExists(command) {
  if (command.includes("\\") || command.includes("/")) {
    return existsSync(command);
  }
  return true;
}

function spawnProcess(label, command, args, options = {}) {
  const child = spawn(command, args, {
    stdio: "inherit",
    shell: isWindows,
    env: {
      ...process.env,
      VITE_API_BASE_URL: process.env.VITE_API_BASE_URL || "/api",
      VITE_API_PROXY_TARGET: process.env.VITE_API_PROXY_TARGET || "http://127.0.0.1:8088",
      ...options.env,
    },
    ...options,
  });

  child.on("exit", (code) => {
    if (!shuttingDown && code !== 0) {
      console.error(`\n[${label}] exited with code ${code ?? "unknown"}.`);
    }
  });

  child.on("error", (error) => {
    console.error(`\n[${label}] failed to start: ${error.message}`);
  });

  return child;
}

let phpCommand = phpCandidates.find(commandExists) || "php";
let shuttingDown = false;

console.log("\nCampanas dev launcher");
console.log("Frontend: http://127.0.0.1:5173/");
console.log("PHP API:  http://127.0.0.1:8088/api/health.php");
console.log("Proxy:    /api -> http://127.0.0.1:8088");
console.log("Note: If MySQL is not running, the API will still return JSON errors instead of broken HTML.\n");

const phpServer = spawnProcess("php-api", phpCommand, [
  "-S",
  "127.0.0.1:8088",
  "-t",
  ".",
]);

const viteBin = isWindows ? "npx.cmd" : "npx";
const viteServer = spawnProcess("vite", viteBin, [
  "vite",
  "--config",
  "vite.config.js",
  "--host",
  "127.0.0.1",
  "--port",
  "5173",
  "--strictPort",
]);

function shutdown() {
  shuttingDown = true;
  phpServer.kill();
  viteServer.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
