# OpenMotion2D

A zero-dependency JavaScript motion sampler for 2D animation. Early prototype, 0.1.0.

Open **demo.html** directly in a modern browser. Pause and drag the timeline to compare a linear jump with an expressive jump. Watch the feet stay planted during anticipation and the body compress on landing.

## Animate a property

Load `motion.js` before your own script, or use `const Motion = require('./motion.js')` in Node.

```js
const angle = Motion.track([[0, 0], [1, 45], [2, 0]]);
console.log(angle(0.5)); // 22.5 degrees
```

Each pair is `[time, value]`. Use strictly increasing finite times in any consistent unit. Values clamp outside the track. Pass `Motion.linear` or your own easing function as the second argument instead of the default smoothstep. Sample multiple tracks at the same time to synchronize them.

`Motion.jump(cycles)` returns height in pixels above the baseline, horizontal and vertical scale (`sx`, `sy`) and eye openness (`eye`). Apply scale around the foot position. One cycle repeats every unit. See the Canvas example in demo.html.

## Development

Run `node test.js` with Node 18+. No install or build step. Contributions should include a reproducible example and tests for new behavior.

## Scope

This version samples numeric tracks and one jump preset. It does not export videos, sync audio or rig characters. Future work: additional presets and a frame export example.

MIT. See LICENSE in the repository.
