# Boost X round 2

[![make.fun bounty](https://make.fun/badge/boost-x-daily-20261215-2000.svg)](https://make.fun/bounty/boost-x-daily-20261215-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261215-2000/morcy23/boost-x-daily-20261215-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261215-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261215-2000/morcy23/boost-x-daily-20261215-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261215-2000)

Entry for the make.fun bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261215-2000):
four quote posts from [@Moracy33](https://x.com/Moracy33), each quoting a
different @makefunai pool post and carrying make.fun / @makefunai plus a
play code, with a like on each answered post.

`POSTS.json` lists the four post addresses. `main.ts` checks the list
(1-4 posts, one account, no duplicates, never @makefunai itself) and copies
it into the output directory:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # Node 22.18+
```

Running it twice produces byte-identical output. The posts and likes stay
public until the results are out. MIT licensed.
