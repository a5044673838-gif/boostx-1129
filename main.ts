// Entry program for a make.fun boost-posts bounty (Node 22, standard library
// only). The entry is the posts themselves: four posts by @ibx1112599 on X,
// each quoting or directly replying to a different @makefunai pool post, with
// make.fun and the play code in each post's own words. This program's only
// job is to hand the house the list of those posts: it reads POSTS.json from
// the repository root and writes it, byte for byte, to the output directory.
// The house reads POSTS.json from the repository and scores the posts' public
// reposts, quotes and likes on X; nothing this program writes is scored.
//
// Run it the way the grader does (outside the grader's container,
// MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It prints nothing on success and exits 0. Two runs write the same bytes:
// no network, no clock, no files outside this repository.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POSTS.json');
let text;
try {
  text = readFileSync(source, 'utf8');
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// The list must parse and hold 1 to 4 of the entrant's own post addresses;
// anything else is refused before grading, so fail loudly here instead.
let list;
try {
  list = JSON.parse(text);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (!list || !Array.isArray(list.posts) || list.posts.length < 1 || list.posts.length > 4) {
  console.error('POSTS.json must hold a "posts" list of 1 to 4 post addresses');
  process.exit(1);
}
// Every address must be one of the entrant's own posts on X, in the form
// the house reads: https://x.com/<handle>/status/<id> (twitter.com passes
// too). The four posts here are three quotes and one direct reply, each
// tied to a different @makefunai pool post.
for (const url of list.posts) {
  if (typeof url !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(url)) {
    console.error(`POSTS.json holds an address the house cannot read: ${url}`);
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), text);
