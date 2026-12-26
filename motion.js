const Motion = (() => {
  const linear = (x) => x;
  const smooth = (x) => x * x * (3 - 2 * x);
  function track(keys, ease = smooth) {
    if (
      !keys.length ||
      keys.some(
        ([t, v], i) =>
          !Number.isFinite(t) ||
          !Number.isFinite(v) ||
          (i && t <= keys[i - 1][0]),
      )
    )
      throw Error("Expected increasing numeric keyframes");
    const frames = keys.map(([t, v]) => [t, v]);
    return (time) => {
      if (!Number.isFinite(time)) throw Error("Invalid time");
      if (time <= frames[0][0]) return frames[0][1];
      for (let i = 1; i < frames.length; i++) {
        const [a, x] = frames[i - 1],
          [b, y] = frames[i];
        if (time <= b) return x + (y - x) * ease((time - a) / (b - a));
      }
      return frames.at(-1)[1];
    };
  }
  const lift = track([
    [0, 0],
    [0.22, 0],
    [0.5, 118],
    [0.78, 0],
    [0.86, 10],
    [0.94, 0],
  ]);
  const stretch = track([
    [0, 1],
    [0.18, 0.69],
    [0.27, 1.28],
    [0.5, 0.98],
    [0.75, 1.2],
    [0.79, 0.65],
    [0.87, 1.09],
    [1, 1],
  ]);
  function jump(t) {
    const p = t - Math.floor(t),
      sy = stretch(p) * (1 + 0.025 * Math.sin(2 * Math.PI * p));
    return {
      height: lift(p),
      sx: 1 / sy,
      sy,
      eye: Math.min(1, 0.06 + Math.abs(p - 0.12) * 35),
    };
  }
  const defaults = {
    action: "Walk",
    emotion: "Happy",
    speed: 1,
    intensity: 1,
    gravity: 1,
    bounce: 0.7,
  };
  // Mouth curvature, eye height, brow angle, open mouth, head tilt.
  const faces = {
    Calm: [2, 10, 0, 0, 0],
    Happy: [15, 9, 0, 0, 0.07],
    Sad: [-10, 7, 5, 0, -0.12],
    Angry: [-5, 6, -7, 0, 0],
    Scared: [-4, 12, 4, 6, -0.06],
    Surprised: [0, 14, 0, 10, 0.1],
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const face = (o) => mix(faces.Calm, faces[o.emotion], o.intensity);
  function pose(t, o) {
    const p = t - Math.floor(t),
      a = p * 2 * Math.PI,
      breath = Math.sin(a);
    const run = o.action === "Run",
      gait = run ? 1 : o.action === "Walk" ? 0.62 : 0;
    const stride = gait * breath,
      air = o.action === "Jump";
    const j = jump(p),
      k = air ? o.bounce : 0;
    const height = air
      ? j.height / Math.sqrt(o.gravity)
      : gait * (run ? 22 : 9) * breath ** 2;
    const sy = 1 + k * (j.sy - 1) + 0.012 * breath;
    return {
      height,
      sy,
      stride,
      gait,
      step: gait * Math.cos(a),
      reach: air ? height / 120 : 0,
      sway: Math.sin(a - 0.45) * 0.045,
      blink: Math.min(1, 0.05 + Math.abs(p - 0.14) * 28),
    };
  }
  function draw(canvas, t, options = {}, expression) {
    const o = { ...defaults, ...options },
      c = canvas.getContext("2d");
    const ink = "#242339",
      mint = "#68e1be",
      white = "#fffdf6",
      orange = "#ff7653";
    const m = pose(t, o),
      [smile, eye, brow, mouth, tilt] = expression || face(o);
    function paint(fill, w = 4, line = ink) {
      c.fillStyle = fill;
      c.fill();
      if (w) {
        c.lineWidth = w;
        c.strokeStyle = line;
        c.stroke();
      }
    }
    function oval(x, y, w, h, color, line = 0) {
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, 7);
      paint(color, line);
    }
    function box(x, y, w, h, r, color, line = 4) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      paint(color, line);
    }
    function bar(x, y, X, Y, w, color) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    c.save();
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.scale(canvas.width / 800, canvas.height / 520);
    c.lineCap = "round";
    if (o.action === "Compare") {
      for (const x of [215, 585]) {
        const v =
          x === 585
            ? jump(t)
            : { height: 118 * (1 - Math.abs(2 * (t % 1) - 1)), sy: 1, eye: 1 };
        oval(x, 365, 65 - v.height * 0.2, 9, "#29254922");
        c.save();
        c.translate(x, 365 - v.height);
        c.scale(1 / v.sy, v.sy);
        oval(0, -55, 55, 55, x === 585 ? mint : orange, 4);
        for (const s of [-1, 1]) oval(19 * s, -60, 5, 10 * v.eye, ink);
        bar(-8, -39, 8, -39, 4, ink);
        c.restore();
        c.fillStyle = ink;
        c.font = "bold 22px sans-serif";
        c.textAlign = "center";
        c.fillText(x === 585 ? "Expressive" : "Linear", x, 415);
      }
      c.restore();
      return;
    }
    oval(400, 435, 118 - m.height * 0.32, 14, "#32305522");
    c.translate(400, 434 - 0.76 * m.height);
    c.scale(0.79 / m.sy, 0.79 * m.sy);
    // Two segments per limb. The planted foot compensates for torso lift.
    for (const s of [-1, 1]) {
      const x = s * (45 + 17 * m.stride + 12 * m.reach) + 17 * m.gait;
      const y =
        -16 +
        m.height * (m.gait ? 1 : 0) -
        Math.max(0, s * m.step) * 55 -
        19 * m.reach;
      const knee = (x + s * 24) / 2 + 22 * m.gait;
      bar(s * 24, -93, knee, -55, 26, ink);
      bar(knee, -55, x, y, 23, ink);
      oval(knee, -55, 11, 11, "#62617c", 4);
      box(x - 21, y - 13, 53, 28, 12, orange);
      box(x - 23, y + 5, 57, 11, 5, white, 3);
    }
    c.translate(0, -137);
    c.rotate(m.sway);
    for (const s of [-1, 1]) {
      const ax = s * (71 + 40 * m.reach) - m.stride * 42,
        ay = 15 - 54 * m.reach;
      const hx = ax + s * 8 - 34 * m.stride,
        hy = ay + 35 - 60 * m.reach - 38 * Math.abs(m.stride);
      bar(s * 42, -15, ax, ay, 23, ink);
      bar(ax, ay, hx, hy, 21, ink);
      oval(ax, ay, 10, 10, "#79788b", 3);
      oval(hx, hy, 18, 19, white, 4);
      oval(hx - s * 13, hy - 5, 7, 8, white, 3);
    }
    box(-53, -52, 106, 108, 33, mint);
    box(-38, -13, 76, 51, 16, white, 3);
    box(-19, 3, 38, 17, 5, ink, 0);
    for (let i = 0; i < 3; i++) box(-15 + i * 11, 7, 8, 9, 2, orange, 0);
    c.translate(0, -102);
    c.rotate(tilt + 1.4 * m.sway);
    bar(0, -54, 140 * m.sway, -88, 7, ink);
    oval(140 * m.sway, -89, 12, 12, orange, 4);
    for (const s of [-1, 1]) box(s * 95 - 13, -15, 26, 55, 12, orange);
    box(-96, -63, 192, 132, 46, mint);
    box(-84, -55, 168, 16, 8, "#a4f6dd", 0);
    box(-81, -44, 162, 100, 36, ink);
    for (const s of [-1, 1]) {
      const x = s * 36;
      oval(x, 4, 7, eye * m.blink, white);
      bar(x - s * 10, -18 - brow, x + s * 10, -18 + brow, 4, white);
      box(s * 53 - 9, 21, 18, 6, 3, orange, 0);
    }
    if (mouth > 1) oval(0, 24, mouth * 0.8, mouth, white);
    else {
      c.beginPath();
      c.moveTo(-14, 21);
      c.quadraticCurveTo(0, 21 + smile, 14, 21);
      c.strokeStyle = white;
      c.lineWidth = 5;
      c.stroke();
    }
    c.restore();
  }
  function play(canvas, options = {}) {
    const o = { ...defaults, ...options },
      start = performance.now();
    let id;
    function frame(now) {
      draw(canvas, ((now - start) * o.speed) / 2000, o);
      id = requestAnimationFrame(frame);
    }
    frame(start);
    return () => cancelAnimationFrame(id);
  }
  return {
    linear,
    smooth,
    track,
    jump,
    defaults,
    faces,
    face,
    mix,
    pose,
    draw,
    play,
  };
})();
if (typeof module !== "undefined") module.exports = Motion;
