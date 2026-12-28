import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");

const buildTimeUtc = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });
await cp(srcDir, distDir, { recursive: true });

const indexPath = path.join(distDir, "index.html");
const indexHtml = await readFile(indexPath, "utf8");
const builtHtml = indexHtml.replaceAll("__BUILD_TIME__", buildTimeUtc);
await writeFile(indexPath, builtHtml, "utf8");

await writeFile(path.join(distDir, ".nojekyll"), "", "utf8");

await writeFile(
  path.join(distDir, "build-info.json"),
  JSON.stringify(
    {
      name: "hello-time-app",
      version: "1.0.0",
      builtAt: buildTimeUtc,
      output: "dist",
      dependencies: 0,
    },
    null,
    2,
  ) + "\n",
  "utf8",
);

console.log(`Built hello-time-app to ${distDir} at ${buildTimeUtc}`);
