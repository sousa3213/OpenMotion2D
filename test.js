const assert = require("node:assert/strict"),
  M = require("./motion");
const f = M.track(
  [
    [0, 0],
    [2, 8],
  ],
  M.linear,
);
assert.equal(f(-1), 0);
assert.equal(f(0.5), 2);
assert.equal(f(3), 8);
assert.throws(() =>
  M.track([
    [1, 0],
    [1, 3],
  ]),
);
assert.deepEqual(M.jump(0), M.jump(1));
assert.equal(M.jump(0.5).height, 118);
for (let i = 0; i < 1000; i++) {
  const m = M.jump(i / 1000);
  assert.ok(Math.abs(m.sx * m.sy - 1) < 1e-10 && m.height >= 0);
  for (const action of ["Idle", "Walk", "Run", "Jump"]) {
    for (const gravity of [0.5, 2]) {
      const o = { ...M.defaults, action, gravity, bounce: 1 };
      const p = M.pose(i / 1000, o);
      assert.ok(
        p.sy > 0 && p.height >= 0 && Object.values(p).every(Number.isFinite),
      );
    }
  }
}
for (const emotion of Object.keys(M.faces)) {
  assert.deepEqual(M.face({ emotion, intensity: 0 }), M.faces.Calm);
  assert.deepEqual(M.face({ emotion, intensity: 1 }), M.faces[emotion]);
}
console.log("PASS • tracks, jump, 8000 pose samples and six expressions");
