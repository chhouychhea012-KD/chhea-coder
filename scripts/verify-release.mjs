const [origin, expected] = process.argv.slice(2);
if (!origin || !expected) throw new Error("Usage: verify-release.mjs ORIGIN RELEASE_ID");
let healthy = false;
for (let attempt = 0; attempt < 20; attempt++) {
  try {
    const response = await fetch(`${origin}/api/health`, { signal: AbortSignal.timeout(3000), cache: "no-store" });
    const body = await response.json();
    if (response.ok && body.status === "ok" && body.release === expected) { healthy = true; break; }
  } catch { /* Startup may still be in progress. Never log URLs from exceptions. */ }
  await new Promise(resolve => setTimeout(resolve, 1000));
}
if (!healthy) throw new Error("Health check did not return the expected release");
const assets = new Set(["/images/logo.png"]);
for (const route of ["/home", "/home/km", "/sitemap.xml", "/robots.txt"]) {
  const response = await fetch(`${origin}${route}`, { signal: AbortSignal.timeout(10000), redirect: "error" });
  if (!response.ok) throw new Error(`Route check failed: ${route} (${response.status})`);
  const body = await response.text();
  if (route === "/home") {
    for (const match of body.matchAll(/(?:src|href)="(\/_next\/static\/[^"<>]+)"/g)) {
      assets.add(match[1].replaceAll("&amp;", "&"));
    }
    if (assets.size === 1) throw new Error("Homepage contains no built scripts or styles");
  }
}
for (const asset of assets) {
  const response = await fetch(`${origin}${asset}`, { signal: AbortSignal.timeout(10000), redirect: "error" });
  if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
    throw new Error(`Missing or incorrectly served asset: ${asset}`);
  }
  await response.arrayBuffer();
}
console.log("Expected release, English/Khmer homepages, sitemap, robots and static assets verified.");
