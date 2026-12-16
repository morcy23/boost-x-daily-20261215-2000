/**
 * Boost X round two: the hand-in program.
 *
 * What this file does, in plain terms:
 *   1. Opens POSTS.json, which sits next to this program.
 *   2. Checks that the manifest names between one and four X posts.
 *   3. Checks that every address is a well-formed status URL.
 *   4. Checks that all of the posts belong to one single account.
 *   5. Refuses the manifest if that account is @makefunai itself,
 *      because the bounty asks participants to amplify the pool
 *      posts from their own account, not to hand the pool back.
 *   6. Copies POSTS.json, byte for byte, into the output folder.
 *
 * The copy step is deliberately boring. The checker downstream
 * reads the copied manifest, so the safest thing this program
 * can do is prove the manifest is sane and then pass it along
 * untouched. Rewriting or reformatting the JSON here would only
 * create room for the copy to drift away from the original.
 *
 * Runtime expectations:
 *   - Node 22 or newer, so TypeScript syntax is stripped natively
 *     and this file can be run directly with `node main.ts`.
 *   - Standard library only. Nothing is downloaded, nothing is
 *     installed, and the program never touches the network.
 *   - The destination folder comes from MAKEFUN_OUTPUT_DIR when
 *     that variable is set, and falls back to /output otherwise.
 *   - Running the program twice in a row must produce exactly
 *     the same output file both times. There are no timestamps,
 *     no random values, and no ordering surprises in the copy.
 */

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** One post after its address has been taken apart and checked. */
interface CheckedPost {
  /** The original address, exactly as written in the manifest. */
  address: string;
  /** The account handle, normalised to lower case for comparison. */
  handle: string;
  /** The numeric status identifier at the end of the address. */
  statusId: string;
}

/** The shape POSTS.json is expected to have once it is parsed. */
interface Manifest {
  posts: unknown;
}

/**
 * Stop the program with a clear, human-readable reason.
 * A thrown error gives a non-zero exit code, which is exactly
 * the signal a checker needs when the manifest is not usable.
 */
function fail(reason: string): never {
  throw new Error(`boost-x hand-in refused: ${reason}`);
}

/** Narrow an unknown parsed value down to a plain object. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Read and parse POSTS.json from the folder containing main.ts.
 * Locating the manifest relative to this file, rather than the
 * current working directory, means the program behaves the same
 * no matter which folder it is launched from.
 */
function readManifest(manifestPath: string): Manifest {
  let rawText: string;
  try {
    rawText = readFileSync(manifestPath, "utf8");
  } catch {
    fail(`could not read the manifest at ${manifestPath}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    fail("POSTS.json is not valid JSON");
  }

  if (!isPlainObject(parsed)) {
    fail("POSTS.json must contain a JSON object");
  }
  if (!("posts" in parsed)) {
    fail('POSTS.json must contain a "posts" field');
  }
  return parsed as Manifest;
}

/**
 * Take one manifest entry apart. The accepted shape is strict:
 * an https address on x.com, one account handle, the word
 * "status", and a purely numeric identifier. Query strings,
 * trailing paths, and other hosts are all rejected, because a
 * hand-in manifest has no reason to carry any of those.
 */
function checkAddress(entry: unknown, position: number): CheckedPost {
  if (typeof entry !== "string") {
    fail(`entry ${position + 1} in "posts" is not a string`);
  }
  const address = entry.trim();
  if (address !== entry) {
    fail(`entry ${position + 1} has stray whitespace around it`);
  }
  const match = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/.exec(
    address,
  );
  if (match === null) {
    fail(`entry ${position + 1} is not an X status address: ${address}`);
  }
  return {
    address,
    handle: match[1].toLowerCase(),
    statusId: match[2],
  };
}

/**
 * Apply every rule the bounty places on the list itself:
 * at least one post, at most four, no repeats, one author,
 * and that author must not be the make.fun account.
 */
function validatePosts(manifest: Manifest): CheckedPost[] {
  const entries = manifest.posts;
  if (!Array.isArray(entries)) {
    fail('"posts" must be an array of addresses');
  }
  if (entries.length < 1) {
    fail('"posts" is empty; at least one post is required');
  }
  if (entries.length > 4) {
    fail(`"posts" holds ${entries.length} entries; the limit is four`);
  }

  const checked = entries.map((entry, index) => checkAddress(entry, index));

  const seenStatusIds = new Set<string>();
  for (const post of checked) {
    if (seenStatusIds.has(post.statusId)) {
      fail(`post ${post.statusId} appears more than once`);
    }
    seenStatusIds.add(post.statusId);
  }

  const handles = new Set(checked.map((post) => post.handle));
  if (handles.size !== 1) {
    fail(
      `posts come from ${handles.size} different accounts; exactly one is allowed`,
    );
  }

  const [onlyHandle] = handles;
  if (onlyHandle === "makefunai") {
    fail("posts must come from a participant account, not @makefunai");
  }

  return checked;
}

/**
 * Decide where the verified manifest should be delivered.
 * An explicit MAKEFUN_OUTPUT_DIR always wins; without one the
 * program uses /output, which is where the judging harness
 * looks for hand-in files.
 */
function resolveOutputDirectory(): string {
  const fromEnvironment = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvironment !== undefined && fromEnvironment.trim() !== "") {
    return fromEnvironment;
  }
  return "/output";
}

/**
 * The whole job, start to finish: find the manifest, prove it
 * obeys the rules, create the destination folder if needed,
 * copy the manifest across unchanged, and say what happened.
 */
function main(): void {
  const programFolder = dirname(fileURLToPath(import.meta.url));
  const manifestPath = join(programFolder, "POSTS.json");
  const outputDirectory = resolveOutputDirectory();
  const deliveredPath = join(outputDirectory, "POSTS.json");

  const manifest = readManifest(manifestPath);
  const posts = validatePosts(manifest);

  mkdirSync(outputDirectory, { recursive: true });
  copyFileSync(manifestPath, deliveredPath);

  const author = posts[0].handle;
  const statusIds = posts.map((post) => post.statusId).join(", ");
  console.log(
    `boost-x round 2: verified ${posts.length} post(s) by @${author} ` +
      `(status ids: ${statusIds}), manifest delivered to ${deliveredPath}`,
  );
}

main();
