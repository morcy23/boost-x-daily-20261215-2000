// Boost X entry hand-in: validate POSTS.json and copy it to the output dir.
// Node 22, standard library only, no network.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
const posts = data.posts as unknown[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, got ${posts.length}`);
}
const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") throw new Error("each post must be a URL string");
  const match = pattern.exec(post);
  if (!match) throw new Error(`not an X post address: ${post}`);
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) throw new Error(`duplicate post: ${post}`);
  ids.add(match[2]);
}
if (handles.size !== 1) {
  throw new Error("all posts must come from one X account");
}
if (handles.has("makefunai")) {
  throw new Error("posts must not come from @makefunai itself");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));
console.log(`boost-x round 2: handed in ${posts.length} post(s) from @${[...handles][0]}`);
