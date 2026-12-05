# Plan: main.ts for news-image-20261204

## Goal

Ship the entry program for make.fun's `news-image-20261204` bounty ("Sum up 4 December's world
news in one image") inside /home/mika/workspace/vivlos/misc/makefun/entry-news-20261204.

The image is already made and sits at the repository root as `entry.png`: a 1024x1024 PNG,
331,427 bytes, sha256 90af817d37711e0fb0957fe44c9a4d7993d8e02ce3d0dca600d9e271d5b22c57. The
program must copy it to the output directory unchanged; the judge sees exactly those bytes.

## Judging criteria, quoted from RULES.txt

1. "It is one day's news and names that day: specific events of that day, recognisable in the
   image, and the date it sums up."
2. "Selection and breadth: the day's most consequential stories, across regions and fields."
3. "It reads: a viewer who missed the day can tell what happened from the image alone."
4. "Faithful: what happened, as reported, without hype, or speculation shown as fact."
5. "Craft: one clear composition ... legible at about 300 pixels across, with no smears,
   artefacts or garbled text."

Hard limits from the same file: PNG or JPEG, `entry.png`, at most 1 MiB (1048576 bytes) and at
most 1024 by 1024 pixels, whole image, no network, two runs must write identical bytes.

## Files to touch

- `main.ts` — write it (the only file this task changes).
- `.gitignore` — already lists out/, out1/, out2/.
- `README.md` — already describes the page; do not change it in this step.

## Files forbidden

- `entry.png` — final art. Do not modify, re-encode, resize or replace it.
- `.makefun/owner.json` — the account wallet marker.
- `LICENSE` — MIT, shipped by the starter.

## Execution steps

1. Read `entry.png` from beside the module using `import.meta.url`, never `process.cwd()`.
2. Reject an empty file or one over `MAX_BYTES = 1048576`, naming which limit failed.
3. When the bytes start with the PNG signature, validate the IHDR chunk: the 13-byte IHDR type,
   then width and height at 16 and 20, each 1..1024. Throw a clear error naming the limit.
4. Resolve the output directory: `process.env.MAKEFUN_OUTPUT_DIR` when set, else `/output`.
5. `mkdirSync(dir, { recursive: true })`, then `writeFileSync(join(dir, "entry.png"), bytes)`.
6. Print one deterministic line naming the output path and the byte count. No timestamps, no
   randomness, no network, no `Date`, no absolute home paths in the output.
7. Exit 0; let errors propagate.
8. Node 22 built-in type stripping only: type annotations are fine, no tsconfig, no packages.

## Definition of done

All of these must pass, with the numbers shown:

- `mkdir -p out1 out2 && MAKEFUN_OUTPUT_DIR=out1 node main.ts && MAKEFUN_OUTPUT_DIR=out2 node main.ts`
  exits 0 twice, and `sha256sum entry.png out1/entry.png out2/entry.png` prints the same
  `90af817d...` hash three times, at 331,427 bytes each.
- `file entry.png` reports `PNG image data, 1024 x 1024`.
- A guard test in a scratch copy outside the repository (never touching the real `entry.png`)
  shows the size limit throwing: a 1,100,000-byte fake PNG must raise an error containing
  `1048576`, and a 2048x2048 fake must raise one naming the width or height limit.
- `node --check` is not available for .ts; instead `node main.ts` running clean is the proof.

## Risks and the way back

- A write to `entry.png` would destroy the art: never open it for writing; the program only reads.
- The guard could reject the real image if the IHDR offsets are wrong: offsets for a PNG are
  fixed (signature 8 bytes, length 4, type 4, width at 16, height at 20), and the byte count
  check above proves the image passes.
- If `node main.ts` fails on type syntax, the fix is to drop the annotations, not to add a build
  step: Node 22 strips types and nothing else.
