import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const legacyRoot = path.join(root, "legacy_php_backend");
fs.mkdirSync(legacyRoot, { recursive: true });

for (const item of ["api", "database", "php-api.log", "php-api.err.log", "START_CAMPANAS_DEV.bat", "INSTALL_API_PROXY_FIX.md"]) {
  const from = path.join(root, item);
  if (!fs.existsSync(from)) continue;
  const to = path.join(legacyRoot, item);
  fs.rmSync(to, { recursive: true, force: true });
  fs.renameSync(from, to);
  console.log(`Moved ${item} -> legacy_php_backend/${item}`);
}

console.log("Legacy PHP backend cleanup complete. The active app now uses Supabase.");
