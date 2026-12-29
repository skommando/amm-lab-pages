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

// 只有实际运动的机构才亮起。多轴联动时保留当前讲解，避免重复切换。
export function mechanismMotion(before, after, previous) {
  const turn = Math.sign(arc(after.angle - before.angle));
  const travel = Math.sign(after.radius - before.radius);
  const lift = Math.sign(after.height - before.height);
  const motion = {turn, travel, lift};
  const focus = motion[previous] ? previous : Object.keys(motion).find(axis => motion[axis]);
  return {...motion, focus: focus ?? previous};
}

export const gearing = {ringTeeth:32,pinionTeeth:8,ringRadius:1.48,pinionRadius:.37};
export const hookRadius = .22;

// Two falls support the hook. The hoist takes up twice the rise; both
// trolley sheaves also roll relative to the rope as the trolley travels.
export function rotation({angle,radius,height}) {
  const slew = angle - Math.PI/2;
  const drum = 2*height/.345;
  return {
    slew,
    pinion: -slew*gearing.ringTeeth/gearing.pinionTeeth + Math.PI/gearing.pinionTeeth,
    drum,
    hoistDrive: -2*drum + Math.PI/8,
    hook: -height/hookRadius,
    running: -radius/.19,
    // 小车向外时牵引绳下段向外走，驱动轮和回绳轮同向转动。
    traction: radius/.23,
    returnWheel: radius/.224,
    lead: (radius+2*height)/.207,
    fixed: radius/.207,
  };
}

export function start() {
  return { angle: loads[0].angle, radius: loads[0].radius, height: 8.42,
    count: 0, loaded: false, retracting: false, locks: {}, assist: {} };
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
function move(s, axis, input, goal, tolerance, step) {
  if (!input) delete s.locks[axis];
  if (s.locks[axis] === Math.sign(input)) return;
  const turn = axis === 'turn', prop = turn ? 'angle' : 'radius';
  const distance = turn ? arc(goal - s.angle) : goal - s.radius;
  // 吸附仅接管剩余的一小段行程，始终遵守每帧速度上限。反推摇杆可退出吸附。
  if (input) s.assist[axis]=distance*input>0 && Math.abs(distance)<=tolerance;
  if (!input && !s.assist[axis]) return;
  const delta=s.assist[axis] ? Math.sign(distance)*step : input*step;
  if (distance*delta>0 && Math.abs(distance)<=Math.abs(delta)) {
    s[prop] = goal;
    delete s.assist[axis];
    if(input)s.locks[axis] = Math.sign(input);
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
    move(s, 'turn', turn, t.angle, .105, .83*dt);
    move(s, 'travel', travel, t.radius, .8, 3.75*dt);
  }
  const aligned = s.angle === t.angle && s.radius === t.radius;
  const floor = aligned ? t.height : clearance - .08;
  // A low hook may be raised at any time. Only the target permits lowering to the load.
  if(lift || !aligned)s.assist.lift=aligned && lift<0 && s.height-t.height<=.18;
  const hoist=s.assist.lift?-1:lift;
  const next = s.height + hoist*4.4*dt;
  s.height = clamp(next, Math.min(s.height, floor), 11.25);
  if (hoist >= 0 || !aligned || s.height > t.height) return;
  s.height = t.height;
  s.locks = {};
  s.assist = {};
  s.loaded = !s.loaded;
  if (!s.loaded) {
    s.count++;
    s.retracting = true;
  }
}
