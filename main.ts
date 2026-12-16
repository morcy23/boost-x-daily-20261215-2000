// Boost X round 2 hand-in.
// Validates POSTS.json and copies it to the output directory.
// Node 22, standard library only, no network access.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const parsed: unknown = JSON.parse(
  readFileSync(join(here, "POSTS.json"), "utf8"),
);
if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object with a posts array");
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must list between 1 and 4 post addresses");
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();

for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every post must be an address string");
  }
  const match = pattern.exec(post);
  if (!match) {
    throw new Error(`not an X post address: ${post}`);
  }
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) {
    throw new Error(`duplicate post id: ${match[2]}`);
  }
  ids.add(match[2]);
}

if (handles.size !== 1) {
  throw new Error("all posts must come from a single X account");
}
const [handle] = handles;
if (handle === "makefunai") {
  throw new Error("posts must not come from @makefunai itself");
}

// Byte-identical output on every run: POSTS.json is copied as-is.
mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));
console.log(
  `boost-x round 2: handed in ${posts.length} post(s) from @${handle} -> ${join(outDir, "POSTS.json")}`,
);
