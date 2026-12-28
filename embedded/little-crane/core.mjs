export const loads = [
  { kind: 'brick', angle: 1.76, radius: 9.4, height: 2.48 },
  { kind: 'pipe', angle: 1.04, radius: 5.45, height: 2.48 },
  { kind: 'wood', angle: 1.19, radius: 12.05, height: 2.48 },
];
export const house = { angle: -.45, radius: 9.4 };
export const clearance = 8.15;
const floors = [.32, 2.98, 4.62];
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const arc = a => Math.atan2(Math.sin(a), Math.cos(a));

// Two falls support the hook. The hoist takes up twice the rise; both
// trolley sheaves also roll relative to the rope as the trolley travels.
export function rotation({radius,height}) {
  return {
    drum: 2*height/.345,
    running: -radius/.19,
    lead: (radius+2*height)/.207,
    fixed: radius/.207,
  };
}

export function start() {
  return { angle: loads[0].angle, radius: loads[0].radius, height: 8.42,
    count: 0, loaded: false, retracting: false, locks: {} };
}
export function position(p) {
  return { x: Math.sin(p.angle) * p.radius, z: Math.cos(p.angle) * p.radius };
}
export function target(s) {
  if (s.count === loads.length) return null;
  if (!s.loaded) return loads[s.count];
  return { ...house, height: floors[s.count] + loads[s.count].height };
}

// The prompt indicates a single physical input. The child can do each axis separately.
export function guide(s) {
  const t = target(s);
  if (!t || s.retracting) return {};
  if (s.angle !== t.angle || s.radius !== t.radius) {
    if (s.height < clearance) return {axis:'lift',sign:1};
    if (s.angle !== t.angle) return {axis:'turn',sign:Math.sign(arc(t.angle - s.angle))};
    return {axis:'travel',sign:Math.sign(t.radius - s.radius)};
  }
  return {axis:'lift',sign:-1};
}

// Latch an axis when entering the alignment zone. Release to drive away again.
function move(s, axis, delta, goal, tolerance) {
  if (!delta) { delete s.locks[axis]; return; }
  if (s.locks[axis] === Math.sign(delta)) return;
  const turn = axis === 'turn', prop = turn ? 'angle' : 'radius';
  const distance = turn ? arc(goal - s.angle) : goal - s.radius;
  if (distance * delta > 0 && Math.abs(distance) <= tolerance + Math.abs(delta)) {
    s[prop] = goal;
    s.locks[axis] = Math.sign(delta);
  } else {
    const next = s[prop] + delta;
    s[prop] = turn ? (Math.abs(next)>Math.PI ? arc(next) : next) : clamp(next,3.25,12.45);
  }
}

export function advance(s, input, dt) {
  if (s.retracting) {
    s.height = Math.min(8.58, s.height + 4.6*dt);
    if (s.height === 8.58) s.retracting = false;
    return;
  }
  const t = target(s);
  if (!t) return;
  const {turn=0, travel=0, lift=0} = input;
  if (s.height >= clearance) {
    move(s, 'turn', turn*.83*dt, t.angle, .105);
    move(s, 'travel', travel*3.75*dt, t.radius, .8);
  }
  const aligned = s.angle === t.angle && s.radius === t.radius;
  const floor = aligned ? t.height : clearance - .6;
  // A low hook may be raised at any time. Only the target permits lowering to the load.
  const next = s.height + lift*4.4*dt;
  s.height = clamp(next, Math.min(s.height, floor), 11.25);
  if (lift >= 0 || !aligned || s.height > t.height + .18) return;
  s.height = t.height;
  s.locks = {};
  s.loaded = !s.loaded;
  if (!s.loaded) {
    s.count++;
    s.retracting = true;
  }
}
