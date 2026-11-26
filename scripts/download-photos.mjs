// Downloads every item photo from Unsplash into ./screenshot-assets (used for LinkedIn screenshots).
// Run: node scripts/download-photos.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const seed = JSON.parse(readFileSync(new URL("../src/lib/seed.json", import.meta.url), "utf8"));
mkdirSync("screenshot-assets", { recursive: true });
let ok = 0;
for (const it of seed.items) {
  const url = `https://images.unsplash.com/photo-${it.photo}?auto=format&fm=jpg&q=85&w=1400`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    writeFileSync(`screenshot-assets/${it.id}.jpg`, Buffer.from(await res.arrayBuffer()));
    ok++;
    console.log("✓", it.id, it.title);
  } catch (e) {
    console.log("✗", it.id, e.message);
  }
}
console.log(`\nDone: ${ok}/${seed.items.length} photos saved in screenshot-assets/`);
