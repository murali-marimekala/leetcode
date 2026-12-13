# leetcode

Practice workspace: a stack-and-heap visualizer plus the PathWise learning roadmap.

## What's here

- [Leetcode.html](Leetcode.html) — interactive visualizer for four classic
  array problems (Contains Duplicate, Two Sum, Valid Anagram, Group
  Anagrams). Open it directly in a browser: pick a program, type an
  optional custom input, then Play Step, Step Into, or Run to End.
- [index.html](index.html) — program hub linking into the visualizer.
- [leetcode-roadmap/](leetcode-roadmap/) — the PathWise app: a concept-first
  learning roadmap for LeetCode 238 (Product of Array Except Self), with a
  SQLite-backed concept library and an embedded visualizer lab.
- `visualgcode-main/` — third-party IDE bundle, unrelated to the above.

## Quick start

Visualizer only:

```sh
open Leetcode.html
```

PathWise roadmap with the concept API:

```sh
cd leetcode-roadmap
python3 server.py
```

Then visit <http://127.0.0.1:8000>. See
[leetcode-roadmap/README.md](leetcode-roadmap/README.md) for details,
including opening the page directly without the server.
