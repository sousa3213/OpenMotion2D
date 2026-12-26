# OpenMotion2D · 0.2.0

[Open the motion studio](https://sousa3213.github.io/OpenMotion2D/demo.html)

A small JavaScript animation toolkit and a Canvas playground. Open `demo.html` locally to try it offline. No install or build step.

## Try a motion study

1. Choose Jump. Set gravity to 0.5× and pause at frame 61 to see the apex.
2. Increase gravity to 2× and compare heights. Gravity scales the jump height at a fixed cycle duration. Squash & stretch changes the body proportions.
3. Switch between expressions. Drag expression strength to zero for a calm face.
4. Choose Compare jumps to revisit the linear and expressive jump study from v0.1.0.

Each loop has 120 timeline positions. Playback uses elapsed time. Walk and Run are stationary cycles. The studio starts paused if the browser requests reduced motion.

## Export and embed

Export a self-contained HTML loop, a transparent PNG frame or a JSON settings object. The loop starts from frame one. Video encoding and audio are outside this release.

Select Code and save the snippet in an HTML file beside `motion.js`. For example:

```html
<canvas width="800" height="520"></canvas>
<script src="motion.js"></script>
<script>
  const canvas = document.querySelector("canvas");
  const stop = Motion.play(canvas, {
    action: "Run", emotion: "Happy", intensity: 0.8, speed: 1.5
  });
  // Call stop() to cancel playback.
</script>
```

Pass a parsed JSON export as the second argument to Motion.play. Use Motion.draw(canvas, cycles, options) for manual timing. Use the same 20:13 aspect ratio as the example.

| Option | Supported values |
| --- | --- |
| action | Idle, Walk, Run, Jump, Compare |
| emotion | Calm, Happy, Sad, Angry, Scared, Surprised |
| speed | 0.25 to 2 (playback multiplier) |
| intensity, bounce | 0 to 1 |
| gravity | 0.5 to 2 |

## Numeric tracks

```js
const angle = Motion.track([[0, 0], [1, 45], [2, 0]]);
console.log(angle(0.5)); // 22.5
```

Supply increasing finite time and value pairs. Values clamp outside the track. The default easing is smoothstep. Pass Motion.linear or a custom easing function as the second argument. Motion.jump(cycles) returns height, sx, sy and eye openness.

## Development

Run `node test.js` with Node 18 or later. To update the standalone studio after editing motion.js, run `node sync.js`. Open demo.html and test the three exports. Contributions should include a small reproducible example and regression tests.

MIT. See the repository LICENSE.
