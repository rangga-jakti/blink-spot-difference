# BLINK: 90 differences, one lens that catches every lie

Two pictures, one is lying. Sweep the Blink Lens, or hold Space to blink
the whole frame between A and B: real differences flicker while everything
identical holds still.

| Campaign | Count |
| --- | --- |
| Differences to find | 90 |
| Levels | 12 |
| Worlds (harbor, night market, pine cabin, desert oasis) | 4 |
| Possible mutations per world | 12 |
| Mirror finale levels | 3 |
| Stars to earn | 36 |

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rangga-jakti/blink-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rangga-jakti/blink-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original browser spot-the-difference game built around the astronomer's
blink comparator. Two near-identical illustrated scenes sit side by side.
Your Blink Lens magnifies the spot under your pointer and alternates the two
pictures inside the glass, split A and B, so a real difference flickers while
everything identical holds still.

Twelve levels cross four hand-drawn vector scenes: Harbor Dusk, Night
Market, Pine Cabin and Desert Oasis. Each scene hides twelve possible
mutations (a flag changes colour, a gull vanishes, a deer turns its head, a
cloud crosses the sun) and every level deals a seeded subset, growing from 5
differences to 10 as the clock shrinks. The last three levels mirror the
right picture. Finds ring both panels with a paired iris marker, combos raise
the score, mistakes cost a heart and five seconds, and a hint drops a dashed
diamond on one hiding place for eight seconds of clock.

No libraries, no network, no external assets: hand-written JavaScript,
canvas rendering and synthesized WebAudio sounds.

## How to play

Serve the game and open it in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080. `?shot=cover|market|mirror|oasis-win`
stages the deterministic screenshot scenes used for the entry screenshots.

## Controls

- Mouse: move the Blink Lens, click either picture to mark a difference
- Hold Space: blink comparator, both pictures flicker A/B in place
- H or the HINT button: reveal a region, costs 8 seconds
- Arrow keys and Enter: keyboard reticle
- R: restart the level

## Tests

```
node playtest.js
```

Drives the real rules headlessly: all twelve levels dealt and cleared,
mirror hit mapping, hint cooldown, timeout and the four screenshot scenes.
