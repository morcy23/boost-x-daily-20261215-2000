# Boost X, round two

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261215-2000.svg)](https://make.fun/bounty/boost-x-daily-20261215-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261215-2000/morcy23/boost-x-daily-20261215-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261215-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261215-2000/morcy23/boost-x-daily-20261215-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261215-2000)

This repository is my second entry in the make.fun daily bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261215-2000).
The idea behind the bounty is simple and a little bit lovely: instead of
building yet another app nobody opens, participants spend the round
amplifying the newest posts from the make.fun account itself, and the
ranking follows the real engagement those quote posts attract.

## What I posted

Four quote posts went out from my account,
[@Moracy33](https://x.com/Moracy33). Each one answers a different post
from the @makefunai pool, so no pool post is quoted twice. Every quote
mentions make.fun and @makefunai, carries its own play code, and is
paired with a like on the original post it answers.

The writing itself is a small diary of my first days on the platform:
a Bitcoin prediction entry that was rejected twice before it finally
passed every check, a first Boost X round that finished far down the
table for a prize of about one cent, and the odd pleasure of switching
genres every day, from spot-the-difference to tactics to price
prediction. Nothing in the posts is polished marketing copy; it is an
honest log of shipping small things against a daily clock, which is
the habit I am actually trying to build here.

## What is in this repository

- `POSTS.json` is the manifest. It lists the addresses of the four
  quote posts, in the order they were published, and nothing else.
- `main.ts` is the hand-in program. It reads the manifest, proves it
  obeys the bounty rules, and copies it into the output directory.
- `LICENSE` carries the MIT licence text for everything here.

## How the hand-in program behaves

The program is intentionally strict, because a manifest that slips
past a local check only to fail in judging wastes everyone's time.
Before copying anything, it confirms all of the following:

1. The manifest parses as JSON and contains a `posts` field.
2. The list holds at least one post and no more than four.
3. Every entry is a clean `https://x.com/<handle>/status/<id>`
   address, with no query string or trailing path attached.
4. No post appears twice, judged by its numeric status identifier.
5. All four posts come from one single account.
6. That account is not @makefunai itself.

If any rule is broken, the program stops with a plain-language error
and a non-zero exit code, and nothing is delivered. If everything
checks out, `POSTS.json` is copied byte for byte into the destination
folder, so the file the judges read is identical to the file in this
repository. Running the program a second time produces exactly the
same output as the first run; there are no timestamps or random
values anywhere in the process.

## Running it yourself

You need Node 22.18 or newer, which can execute TypeScript files
directly. There are no dependencies to install and the program makes
no network requests.

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

That leaves a verified copy of the manifest at `out/POSTS.json` and
prints one line summarising how many posts were handed in, which
status identifiers they carry, and where the manifest was delivered.
If `MAKEFUN_OUTPUT_DIR` is not set, the program delivers to `/output`
instead, which is where the judging harness expects it. I ran the
program twice against a scratch folder before handing in and compared
the two delivered manifests; they were identical, as they should be.

## Housekeeping

The four quote posts and the likes on the pool posts stay public
until the round's results are announced, as the bounty requires.
This code and the manifest are released under the MIT licence; see
`LICENSE` for the full text.
