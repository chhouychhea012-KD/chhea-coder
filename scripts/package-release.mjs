import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const id = process.env.RELEASE_ID;
if (!id || !/^[a-f0-9]{40}-[0-9]+-[0-9]+$/.test(id)) throw new Error("Invalid RELEASE_ID");
if (process.platform !== "linux" || process.arch !== "x64") throw new Error("Package on Linux x64, matching production");
if (existsSync("release")) throw new Error("release/ already exists; use a fresh build workspace");
if (!existsSync(".next/standalone/server.js")) throw new Error("Build standalone first");
// Fail closed if Next traced an env file or a database. Never upload either.
function inspect(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".env") || entry.name === ".data" || /\.sqlite(?:-wal|-shm)?$/.test(entry.name)) {
      throw new Error("Private runtime files found in build; package only from clean CI");
    }
    if (entry.isDirectory()) inspect(join(dir, entry.name));
  }
}
inspect(".next/standalone");
inspect("public");
mkdirSync("release");
cpSync(".next/standalone", "release", { recursive: true, verbatimSymlinks: true });
cpSync(".next/static", "release/.next/static", { recursive: true });
cpSync("public", "release/public", { recursive: true });
cpSync("deploy/ecosystem.config.cjs", "release/ecosystem.config.cjs");
cpSync("scripts/activate-release.sh", "release/activate-release.sh");
cpSync("scripts/verify-release.mjs", "release/verify-release.mjs");
writeFileSync("release/RELEASE_ID", `${id}\n`);
writeFileSync("release/runtime.json", JSON.stringify({ platform: process.platform, arch: process.arch, nodeMajor: process.versions.node.split(".")[0] }));
console.log("Packaged standalone server, public assets and release tools; no runtime credentials.");
