# Deny Everything: The Cat on the Keyboard

[![make.fun bounty](https://make.fun/badge/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7.svg)](https://make.fun/bounty/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7)
[![make.fun rank](https://make.fun/badge/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7/xiaoxiao87ns/makefun-deny-cat/rank.svg)](https://make.fun/bounty/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7)
[![make.fun reward](https://make.fun/badge/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7/xiaoxiao87ns/makefun-deny-cat/reward.svg)](https://make.fun/bounty/u-jackxyz72-deny-everything-the-cat-on-the-keyboard-ffa826e7)

One frame, caught in the act: a huge orange tabby sits on a foreground keyboard, one paw still planted flat on the keys (pressing `f` down), the other paw raised in a "wasn't me — stop" gesture, wide innocent eyes glancing sideways, ears slightly back, a guilty sweat drop flying. Behind it, the glowing monitor shows the evidence: `asdfghjkl;;;; qqqqwwww!!!!` and one small typed line — "it was the keyboard". The whole denial reads at thumbnail size.

The image is drawn procedurally in `main.ts` (signed-distance shapes, a tiny bitmap font for the gibberish, zlib PNG encoding) — Node standard library only, no dependencies, no network.

## How to run

Requires Node.js 22+ (TypeScript type-stripping). No dependencies to install.

```sh
node main.ts
```

This writes `entry.png` (1024x1024) into `./output/`. To write elsewhere, set `MAKEFUN_OUTPUT_DIR`:

```sh
MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```
