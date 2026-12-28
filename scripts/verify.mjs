import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const baseUrl = process.env.VERIFY_URL || "http://127.0.0.1:4173";

const requiredFiles = ["index.html", "styles.css", "app.js", "favicon.svg", "build-info.json"];
for (const file of requiredFiles) {
  const content = await readFile(path.join(distDir, file), "utf8");
  assert.ok(content.length > 0, `${file} should not be empty`);
}
await access(path.join(distDir, ".nojekyll"));
console.log("PASS dist/.nojekyll exists");

const builtHtml = await readFile(path.join(distDir, "index.html"), "utf8");
assert.ok(!builtHtml.includes("__BUILD_TIME__"), "Build timestamp placeholder should be replaced");
assert.ok(builtHtml.includes("<h1") && builtHtml.includes("Hello"), "HTML should contain Hello heading");
for (const relRef of ['href="./favicon.svg"', 'href="./styles.css"', 'src="./app.js"']) {
  assert.ok(builtHtml.includes(relRef), `HTML should use subpath-safe relative ref ${relRef}`);
}
assert.ok(!/(?:href|src)="\//.test(builtHtml), "HTML must not contain root-absolute asset paths");
console.log("PASS subpath-safe relative asset references");

const buildInfo = JSON.parse(await readFile(path.join(distDir, "build-info.json"), "utf8"));
assert.equal(buildInfo.name, "hello-time-app");

const checks = [
  { path: "/", type: "text/html", includes: "Hello" },
  { path: "/styles.css", type: "text/css", includes: "--accent" },
  { path: "/app.js", type: "text/javascript", includes: "Asia/Taipei" },
  { path: "/favicon.svg", type: "image/svg+xml", includes: "<svg" },
  { path: "/build-info.json", type: "application/json", includes: "hello-time-app" },
];

for (const check of checks) {
  const res = await fetch(`${baseUrl}${check.path}`);
  assert.equal(res.status, 200, `${check.path} should return HTTP 200`);
  const contentType = res.headers.get("content-type") || "";
  assert.ok(contentType.includes(check.type), `${check.path} content-type should include ${check.type}`);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  const body = await res.text();
  assert.ok(body.includes(check.includes), `${check.path} body should include ${check.includes}`);
  console.log(`PASS ${res.status} ${check.path} (${contentType}, ${body.length} bytes)`);
}

const traversalRes = await fetch(`${baseUrl}/../package.json`);
assert.ok(traversalRes.status === 403 || traversalRes.status === 404, "Path traversal must be blocked");
console.log(`PASS ${traversalRes.status} path-traversal-blocked`);

console.log(`ALL CHECKS PASSED (builtAt: ${buildInfo.builtAt})`);
