// Small input helpers shared by the three games: an on-screen stick,
// swipe detection and a keyboard fallback so the games also work on a desktop.

export function makeStick(base, knob, onChange) {
  const vec = { x: 0, y: 0 };
  let active = null;

  function read(e) {
    const r = base.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const max = r.width / 2 - 10;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > max) {
      dx = (dx / d) * max;
      dy = (dy / d) * max;
    }
    vec.x = dx / max;
    vec.y = dy / max;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    onChange(vec.x, vec.y);
  }

  function release() {
    vec.x = 0;
    vec.y = 0;
    knob.style.transform = "translate(0px, 0px)";
    onChange(0, 0);
  }

  base.addEventListener("pointerdown", (e) => {
    active = e.pointerId;
    try { base.setPointerCapture(e.pointerId); } catch (_) {}
    read(e);
    e.preventDefault();
  });

  base.addEventListener("pointermove", (e) => {
    if (e.pointerId === active) read(e);
  });

  const end = (e) => {
    if (e.pointerId !== active) return;
    active = null;
    release();
  };
  base.addEventListener("pointerup", end);
  base.addEventListener("pointercancel", end);
  base.addEventListener("lostpointercapture", end);

  return vec;
}

export function onSwipe(el, cb, minDist = 22) {
  let id = null;
  let sx = 0;
  let sy = 0;

  el.addEventListener("pointerdown", (e) => {
    id = e.pointerId;
    sx = e.clientX;
    sy = e.clientY;
  });

  el.addEventListener("pointerup", (e) => {
    if (e.pointerId !== id) return;
    id = null;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.hypot(dx, dy) < minDist) return;
    if (Math.abs(dx) > Math.abs(dy)) cb(dx > 0 ? "right" : "left");
    else cb(dy > 0 ? "down" : "up");
  });

  el.addEventListener("pointercancel", () => { id = null; });
}

// Arrow keys / WASD as an analog vector. Up is negative Y, matching the stick.
export function keyVector() {
  const vec = { x: 0, y: 0 };
  const held = new Set();

  function apply() {
    let x = 0;
    let y = 0;
    if (held.has("left")) x -= 1;
    if (held.has("right")) x += 1;
    if (held.has("up")) y -= 1;
    if (held.has("down")) y += 1;
    const len = Math.hypot(x, y);
    vec.x = len > 1 ? x / len : x;
    vec.y = len > 1 ? y / len : y;
  }

  const map = {
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right",
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
  };

  window.addEventListener("keydown", (e) => {
    const dir = map[e.key];
    if (!dir) return;
    held.add(dir);
    apply();
    e.preventDefault();
  });

  window.addEventListener("keyup", (e) => {
    const dir = map[e.key];
    if (!dir) return;
    held.delete(dir);
    apply();
  });

  window.addEventListener("blur", () => {
    held.clear();
    apply();
  });

  return vec;
}

// Discrete arrow input for the snake: fires once per press.
export function onArrowKeys(cb) {
  const map = {
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right",
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
  };
  window.addEventListener("keydown", (e) => {
    const dir = map[e.key];
    if (!dir) return;
    e.preventDefault();
    cb(dir);
  });
}
