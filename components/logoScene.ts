// The home page intro film, drawn on a canvas (loaded only when it plays).
// Inside the logo's test tube a pincer catalyst adds H2 to CO2 and gives formic acid (CO2 + H2 -> HCOOH): H2 splits
// between metal and nitrogen, the hydride goes to carbon and the N-H proton to oxygen, and the catalyst is free again.
// The camera then pulls back through the glass until the whole logo shows, and the logo glides to its place.
// Shapes use typical bond lengths and angles in angstroms; this is an illustration, not a calculated pathway.
import { createMoleculeRenderer, KIND, LIQUID_COLOURS, type Ball, type Stick } from './moleculeRenderer';

type Vec = [number, number, number];
type Atom = { el: string; p: Vec };
type Bond = { i: number; j: number; order?: number; a?: number };
type Molecule = { atoms: Atom[]; bonds: Bond[] };

const LOGO = { w: 277, h: 320, src: '/images/lab-logo-hex-2304.webp' };
// The test tube in the logo, in logo units (traced from the artwork)
const TUBE = { left: 108.1, right: 128.8, top: 100.2, bottom: 200.3, lipLeft: 104.5, lipRight: 132.5, liquidLeft: 109.4, liquidRight: 128.1, liquidTop: 135.5, liquidBottom: 199.3 };
const START = { x: (TUBE.liquidLeft + TUBE.liquidRight) / 2, y: 172 };
// The whole timing, in seconds. Change the speed of the film here.
const TIME = {
  light: [0, 1.3],          // beams open and the catalyst comes into focus
  hydrogen: [0.15, 1.75],   // H2 flies in
  opens: [1.6, 2.25],       // and splits between metal and nitrogen
  dioxide: [0.9, 2.6],      // CO2 flies in
  transfer: [2.5, 3.35],    // both hydrogens cross: the slow moment
  parting: [3.15, 4.7],     // catalyst sinks away
  turn: [3.3, 4.15],        // formic acid turns towards the camera
  pull: [4, 5.7],           // camera leaves the tube
  lights: [4.3, 5.45],      // logo goes from night to full light
  sharpen: [4.3, 5.2],      // and from blur into focus
  gleam: [5.55, 6.2],       // a line of light passes across it
  photo: [5.5, 6.8],        // group photo clears from the dark
  glide: [6.1, 7],          // logo goes to its place
} as const;
const PULL = TIME.pull[0], HOLD = TIME.pull[1], GLIDE = TIME.glide[0], END = TIME.glide[1];

const NIGHT = '5, 13, 28'; // the dark around the logo; same colour as the waiting screen in LogoIntro.module.css

const rgb = (hex: string) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255);
const ELEMENTS: Record<string, { r: number; colour: number[]; kind?: number }> = {
  H: { r: 0.28, colour: rgb('#f3efe6') },
  C: { r: 0.41, colour: rgb('#3c4149') },
  O: { r: 0.4, colour: rgb('#c01a14') },
  N: { r: 0.4, colour: rgb('#2f5be0') },
  P: { r: 0.49, colour: rgb('#dd7a1c') },
  M: { r: 0.7, colour: rgb('#a892dc'), kind: KIND.metal },
};
const STICK = 0.09;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };
const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixVec = (a: Vec, b: Vec, k: number): Vec => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
// A point moving along a curve from a to b, bending towards c
const curve = (a: Vec, c: Vec, b: Vec, k: number) => mixVec(mixVec(a, c, k), mixVec(c, b, k), k);
// Small natural sway after something lands
const sway = (since: number) => (since > 0 ? Math.exp(-2.6 * since) * Math.sin(7.5 * since) : 0);
// A smooth path through [time, value] points, with no stops in between
const path = (...keys: [number, number][]) => (t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys.length - 1;
  if (t >= keys[last][0]) return keys[last][1];
  const n = keys.findIndex(([at]) => at > t) - 1;
  const [t0, a] = keys[n], [t1, b] = keys[n + 1], width = t1 - t0, x = (t - t0) / width;
  const slope = (i: number) => (i <= 0 || i >= last ? 0 : (keys[i + 1][1] - keys[i - 1][1]) / (keys[i + 1][0] - keys[i - 1][0]));
  const x2 = x * x, x3 = x2 * x;
  return a * (2 * x3 - 3 * x2 + 1) + slope(n) * width * (x3 - 2 * x2 + x) + b * (3 * x2 - 2 * x3) + slope(n + 1) * width * (x3 - x2);
};
// The camera: size of things, angle around the catalyst, height it looks from, point it looks at, sharp distance
const CAMERA = {
  close: path([0, 0.74], [1.2, 0.95], [2.6, 1.08], [3.2, 1.2], [4.1, 1.16], [5.2, 1]),
  around: path([0, -1.15], [1.4, -0.72], [3, -0.34], [4.3, -0.1], [5.6, 0.04]),
  above: path([0, 0.5], [1.6, 0.34], [3, 0.24], [4.4, 0.12]),
  lookX: path([0, 0.5], [2, 0.35], [3.2, 0.5], [4.1, 0.45]),
  lookY: path([0, -2.5], [1.6, -2], [3, -1.55], [4.1, 0]),
  sharp: path([0, 15], [1.1, 1], [2, 0], [3.3, 0], [4.1, 4.5]),
};
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const molecule = (atoms: [string, number, number, number][], bonds: [number, number, number?][]): Molecule => ({
  atoms: atoms.map(([el, x, y, z]) => ({ el, p: [x, y, z] })),
  bonds: bonds.map(([i, j, order]) => ({ i, j, order })),
});
const ring = [0, 1, 2, 3, 4, 5].map((n) => (n * Math.PI) / 3);
const DRIFTING: Molecule[] = [
  molecule([['H', -0.37, 0, 0], ['H', 0.37, 0, 0]], [[0, 1]]),
  molecule([['C', 0, 0, 0], ['O', -1.16, 0, 0], ['O', 1.16, 0, 0]], [[0, 1, 2], [0, 2, 2]]),
  molecule([['O', 0, -0.2, 0], ['H', 0.76, 0.39, 0], ['H', -0.76, 0.39, 0]], [[0, 1], [0, 2]]),
  // methanol
  molecule([['C', -0.7, 0, 0], ['O', 0.73, 0, 0], ['H', 1.05, 0.9, 0], ['H', -1.06, 1.03, 0], ['H', -1.06, -0.51, 0.89], ['H', -1.06, -0.51, -0.89]], [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5]]),
  // ammonia
  molecule([['N', 0, 0.1, 0], ['H', 0.94, -0.24, 0], ['H', -0.47, -0.24, 0.81], ['H', -0.47, -0.24, -0.81]], [[0, 1], [0, 2], [0, 3]]),
  // formaldehyde
  molecule([['C', 0, -0.5, 0], ['O', 0, 0.71, 0], ['H', 0.94, -1.08, 0], ['H', -0.94, -1.08, 0]], [[0, 1, 2], [0, 2], [0, 3]]),
  // ethanol
  molecule([['C', -1.2, -0.25, 0], ['C', 0, 0.56, 0], ['O', 1.15, -0.25, 0], ['H', 1.93, 0.3, 0], ['H', -2.1, 0.37, 0], ['H', -1.2, -0.89, 0.88], ['H', -1.2, -0.89, -0.88], ['H', 0, 1.2, 0.88], ['H', 0, 1.2, -0.88]], [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]]),
  // benzene
  molecule(
    [...ring.map((a): [string, number, number, number] => ['C', 1.39 * Math.cos(a), 1.39 * Math.sin(a), 0]), ...ring.map((a): [string, number, number, number] => ['H', 2.48 * Math.cos(a), 2.48 * Math.sin(a), 0])],
    ring.flatMap((_, n): [number, number, number?][] => [[n, (n + 1) % 6, n % 2 ? 1 : 2], [n, n + 6]]),
  ),
  // formic acid
  molecule([['C', 0, 0, 0], ['O', -0.69, 0.98, 0], ['O', 1.34, 0, 0], ['H', -0.39, -1.02, 0], ['H', 1.61, 0.93, 0]], [[0, 1, 2], [0, 2], [0, 3], [2, 4]]),
];

// PNP pincer complex seen from the side: metal and nitrogen in the plane of the screen, the phosphorus arms in depth
const CATALYST = molecule(
  [
    ['M', 0, 0, 0], ['N', 2.1, 0, 0], ['P', 0.35, 0, 2.25], ['P', 0.35, 0, -2.25],
    ['C', 2.85, 0.1, 1.25], ['C', 2.15, -0.1, 2.5], ['C', 2.85, 0.1, -1.25], ['C', 2.15, -0.1, -2.5],
    ['C', -0.35, 1.15, 3.5], ['C', -0.35, -1.15, 3.5], ['C', -0.35, 1.15, -3.5], ['C', -0.35, -1.15, -3.5],
    ['C', -0.05, -1.82, 0], ['O', -0.08, -2.97, 0], ['C', -1.84, 0, 0], ['O', -2.99, 0, 0],
  ],
  [[0, 1], [0, 2], [0, 3], [1, 4], [4, 5], [5, 2], [1, 6], [6, 7], [7, 3], [2, 8], [2, 9], [3, 10], [3, 11], [0, 12], [12, 13, 3], [0, 14], [14, 15, 3]],
);

// The reaction in the middle at time t
function reaction(t: number): Molecule {
  const split = span(t, ...TIME.opens), transfer = span(t, ...TIME.transfer), part = span(t, ...TIME.parting);
  const metal: Vec = [-0.4 - part * 1.5, -2.95 - part * 5.5, -part * 13];
  const landed = sway(t - TIME.hydrogen[1]);
  // H2 passes the camera, comes down between metal and nitrogen, opens, and its two atoms settle on them
  const way = clamp((t - TIME.hydrogen[0]) / (TIME.hydrogen[1] - TIME.hydrogen[0]));
  const above = add(curve([7.5, 3.4, 15], [4.6, 2.6, 2], [0.65, -1.15, 0], 1 - (1 - way) ** 2.2), [0, landed * 0.16, 0]);
  const tilt = (1 - way) * 5.5 + landed * 0.25, lean = (1 - way) * 2.4;
  const offset: Vec = [0.37 * Math.cos(tilt) * Math.cos(lean), 0.37 * Math.sin(tilt), 0.37 * Math.sin(lean)];
  const hydride = mixVec(mixVec(add(above, [-offset[0], -offset[1], -offset[2]]), [-0.4, -1.35, 0], split), [-0.39, -1.02, 0], transfer);
  const proton = mixVec(mixVec(add(above, offset), [1.8, -1.97, 0], split), [1.61, -0.93, 0], transfer);
  // CO2 arrives over them and bends as it takes the hydrogens
  const fly = clamp((t - TIME.dioxide[0]) / (TIME.dioxide[1] - TIME.dioxide[0]));
  const c = add(curve([-13, 5.5, -9], [-5, 5.2, 4], [0, 0.45, 0], 1 - (1 - fly) ** 2.4), [0, -0.45 * transfer + sway(t - TIME.dioxide[1] + 0.3) * 0.07, 0]);
  const roll = (1 - fly) ** 1.5 * 3.2, yaw = (1 - fly) * 2.2;
  const arm: Vec = [Math.cos(roll) * Math.cos(yaw), -Math.sin(roll), Math.cos(roll) * Math.sin(yaw)];
  const o1 = add(c, mixVec([-1.16 * arm[0], -1.16 * arm[1], -1.16 * arm[2]], [-0.69, 0.98, 0], transfer));
  const o2 = add(c, mixVec([1.16 * arm[0], 1.16 * arm[1], 1.16 * arm[2]], [1.34, 0, 0], transfer));
  // Afterwards the O-H turns about the C-O bond to its usual side
  const turn = span(t, ...TIME.turn) * Math.PI;
  const settled: Vec = [proton[0], proton[1] * Math.cos(turn) + proton[2] * Math.sin(turn), proton[2] * Math.cos(turn) - proton[1] * Math.sin(turn)];
  const old = 1 - clamp((transfer - 0.15) * 1.8), fresh = clamp((transfer - 0.25) * 1.5);
  // The product comes towards the camera and turns a little
  const free = span(t, ...TIME.parting), spin = free * 0.55 + Math.max(0, t - TIME.parting[0]) * 0.1;
  const freed = ([x, y, z]: Vec): Vec => [0.45 + (x - 0.45) * Math.cos(spin) + z * Math.sin(spin), y, z * Math.cos(spin) - (x - 0.45) * Math.sin(spin) + free * 4.5];
  return {
    atoms: [
      ...([['C', c], ['O', o1], ['O', o2], ['H', hydride], ['H', settled]] as [string, Vec][]).map(([el, p]) => ({ el, p: freed(p) })),
      ...CATALYST.atoms.map(({ el, p }) => ({ el, p: add(p, metal) })),
    ],
    bonds: [
      { i: 0, j: 1, order: 2 }, { i: 0, j: 2, order: 2 - transfer },
      { i: 3, j: 4, a: 1 - clamp(split * 1.6) },
      { i: 5, j: 3, a: clamp(split * 1.6 - 0.6) * old }, { i: 6, j: 4, a: clamp(split * 1.6 - 0.6) * old },
      { i: 0, j: 3, a: fresh }, { i: 2, j: 4, a: fresh },
      ...CATALYST.bonds.map((b) => ({ ...b, i: b.i + 5, j: b.j + 5 })),
    ],
  };
}

/** Plays the film. `place` is where the finished logo sits. Returns a function that stops it. */
export function playLogoScene(canvas: HTMLCanvasElement, place: DOMRect, on: { firstFrame(): void; landing(): void; end(): void }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) { on.end(); return () => {}; }
  const box = canvas.getBoundingClientRect();
  const W = box.width, H = box.height;
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (W * H)));
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  // The molecules are drawn a little less fine than the logo; on phones and very large screens that saves most of the work
  const phone = W < 700;
  const renderer = createMoleculeRenderer(W, H, Math.min(dpr, phone ? 1.5 : 2, Math.sqrt(2e6 / (W * H))));
  if (!renderer) { on.end(); return () => {}; }
  const soft = document.createElement('canvas'), softCtx = soft.getContext('2d')!; // small copy of the logo, for the blur
  const logo = new Image();
  logo.src = LOGO.src;

  // Camera: pixels per logo unit at the start (liquid fills the screen), for the large logo, and at its final place
  const zoom0 = Math.max((W * 1.12) / (TUBE.liquidRight - TUBE.liquidLeft), (H * 1.1) / 50);
  const zoom1 = Math.min((H * 0.7) / LOGO.h, (W * 0.84) / LOGO.w);
  const zoom2 = place.width / LOGO.w;
  const middle = { x: W / 2, y: H * 0.53 };
  const end = { x: place.left - box.left + place.width / 2, y: place.top - box.top + place.height / 2 };
  const angstrom = Math.min(W * 0.103, H * 0.094); // pixels per angstrom at the sharp distance
  const LENS = 24; // distance of the camera, in angstroms

  // Molecules drifting through the liquid, in angstroms around the reaction. Fixed seed: the film never changes.
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = ((START.y - TUBE.liquidTop) * zoom0) / angstrom, bottom = ((START.y - TUBE.liquidBottom) * zoom0) / angstrom;
  const wide = W / angstrom, high = H / angstrom;
  const drifting: { shape: Molecule; at: Vec; angle: Vec; spin: Vec; drift: Vec }[] = [];
  const release = (shape: number, at: Vec) => drifting.push({
    shape: DRIFTING[shape % DRIFTING.length], at,
    angle: [random() * 6, random() * 6, random() * 6],
    spin: [(random() - 0.5) * 0.9, (random() - 0.5) * 0.9, (random() - 0.5) * 0.5],
    drift: [(random() - 0.5) * 0.5, 0.12 + random() * 0.3, 0],
  });
  // Around the reaction by hand (x and y in half screens, z in angstroms): a few beside it, more behind, two at the lens
  ([
    [3, -0.66, -0.34, -3], [8, 0.72, -0.5, -5], [1, 0.62, 0.42, -3.5], [7, -0.74, 0.5, -8],
    [2, -0.42, 0.78, -12], [5, 0.36, 0.72, -15], [0, 0.86, 0.02, -9], [6, -0.92, 0.06, -13], [4, 0.1, -0.86, -11],
    [7, 0.58, -0.06, -21], [3, -0.48, 0.18, -23], [1, -0.16, 0.5, -26], [8, 0.2, 0.28, -28], [0, -0.68, -0.72, -19], [5, 0.9, 0.74, -24],
    [3, -1.02, -0.86, 9], [7, 1.5, 1.0, 9],
  ] as [number, number, number, number][]).forEach(([shape, x, y, z]) => {
    if (phone && z < -20) return; // a small screen only shows these as clutter
    const spread = W < H * 1.4 && z > -9 && z < 0 ? 1.8 : 1; // narrow screens: no room beside the catalyst, so above and below it
    release(shape, [(x * wide * (LENS - z)) / LENS / 2, (y * spread * high * (LENS - z)) / LENS / 2, z]);
  });
  // The rest of the tube, seen only as the camera pulls back
  for (let y = bottom + 1; y < top - 1; y += 2.1) if (Math.abs(y) > high * 0.75) release(Math.floor(random() * 9), [(random() - 0.5) * wide, y, -random() * 16]);

  // Bubbles rise in small groups; specks float everywhere and turn into soft discs out of focus
  const bubbles = [-0.62, 0.48, 0.82, -0.3].flatMap((x, group) => Array.from({ length: 5 }, () => ({
    at: [x * wide * 0.5 + (random() - 0.5) * 1.6, -high * 0.5 + (random() - 0.5) * high * 0.8 - group, -2 - random() * 9] as Vec, r: 0.06 + random() ** 2 * 0.3, up: 0.7 + random() * 0.8, phase: random() * 6,
  })));
  const specks = Array.from({ length: phone ? 35 : 70 }, () => ({ at: [(random() - 0.5) * wide * 1.7, (random() - 0.5) * high * 1.7, mix(-7, 5, random())] as Vec, r: 0.018 + random() * 0.03, phase: random() * 6 }));

  let quality = 2; // 2 everything, 1 lighter, 0 no blur or glow; drops when the film runs below about 28 frames a second

  // The picture inside the tube
  const film = (t: number, X: (x: number) => number, Y: (y: number) => number, f: number, pull: number) => {
    const slow = t - 0.45 * span(t, TIME.transfer[0] - 0.2, TIME.transfer[1] + 0.2); // drifting things slow down at the key moment
    const cx = X(START.x), cy = Y(START.y), unit = angstrom * f * CAMERA.close(t);
    const [yaw, pitch] = [CAMERA.around(t), CAMERA.above(t)];
    const [sinY, cosY, sinP, cosP] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
    const lookX = CAMERA.lookX(t), lookY = CAMERA.lookY(t);
    // From angstroms to the screen. `share` is how much of the camera's turn applies: all for the reaction, little for the rest.
    const project = ([x, y, z]: Vec, share: number) => {
      const [sy, cyw, sp, cp] = share === 1 ? [sinY, cosY, sinP, cosP] : [Math.sin(yaw * share), Math.cos(yaw * share), Math.sin(pitch * share), Math.cos(pitch * share)];
      const ox = x - lookX * share, oy = y - lookY * share;
      const x1 = ox * cyw + z * sy, z1 = z * cyw - ox * sy;
      const y1 = oy * cp - z1 * sp, z2 = oy * sp + z1 * cp;
      const near = LENS / Math.max(3, LENS - z2);
      return { x: cx + x1 * unit * near, y: cy - y1 * unit * near, z: z2 * unit, near };
    };
    const balls: Ball[] = [], sticks: Stick[] = [];
    const put = (m: Molecule, share: number, haze: number) => {
      const points = m.atoms.map(({ p }) => project(p, share));
      m.atoms.forEach((a, n) => {
        const q = points[n], { r, colour, kind = KIND.plain } = ELEMENTS[a.el];
        balls.push({ x: q.x, y: q.y, z: q.z, r: r * unit * q.near, colour, haze, kind });
      });
      for (const { i, j, order = 1, a = 1 } of m.bonds) {
        if (a <= 0.02) continue;
        const p = points[i], q = points[j], length = Math.hypot(q.x - p.x, q.y - p.y) || 1, near = (p.near + q.near) / 2;
        const nx = (-(q.y - p.y) / length) * unit * near, ny = ((q.x - p.x) / length) * unit * near;
        const stick = (shift: number, width: number) => sticks.push({
          a: [p.x + nx * shift, p.y + ny * shift, p.z], b: [q.x + nx * shift, q.y + ny * shift, q.z],
          r: STICK * unit * near * width, from: ELEMENTS[m.atoms[i].el].colour, to: ELEMENTS[m.atoms[j].el].colour, haze,
        });
        if (order > 2) { stick(-0.2, 0.6); stick(0, 0.6); stick(0.2, 0.6); continue; }
        const second = order - 1; // 0 single, 1 double
        stick(0.15 * second, mix(1, 0.8, second) * a);
        if (second > 0.03) stick(-0.15 * second, 0.8 * second * a);
      }
    };

    const main = reaction(t);
    put(main, 1, 0);
    const shadowing = balls.slice();
    const DRIFT = 0.35;
    for (const m of drifting) {
      const at: Vec = [m.at[0] + m.drift[0] * slow, m.at[1] + m.drift[1] * slow, m.at[2]];
      const q = project(at, DRIFT), margin = 3.5 * unit * q.near;
      if (q.x < -margin || q.x > W + margin || q.y < -margin || q.y > H + margin) continue;
      const turn = (n: number) => m.angle[n] + m.spin[n] * slow;
      const [sa, ca, sb, cb, sc, cc] = [Math.sin(turn(0)), Math.cos(turn(0)), Math.sin(turn(1)), Math.cos(turn(1)), Math.sin(turn(2)), Math.cos(turn(2))];
      put({ bonds: m.shape.bonds, atoms: m.shape.atoms.map(({ el, p: [x, y, z] }) => {
        const x1 = x * cc - y * sc, y1 = x * sc + y * cc, x2 = x1 * cb + z * sb, z1 = z * cb - x1 * sb;
        return { el, p: add(at, [x2, y1 * ca - z1 * sa, y1 * sa + z1 * ca]) };
      }) }, DRIFT, clamp(0.02 + Math.max(0, -m.at[2] - 1) * 0.03) * (1 - 0.6 * pull));
    }
    if (f > 0.15) {
      for (const b of bubbles) {
        const q = project([b.at[0] + Math.sin(slow * 1.7 + b.phase) * 0.14, b.at[1] + b.up * slow, b.at[2]], DRIFT);
        balls.push({ x: q.x, y: q.y, z: q.z, r: b.r * unit * q.near, colour: [1, 1, 1], haze: 0.15, kind: KIND.bubble });
      }
      for (const s of specks) {
        const q = project([s.at[0] + Math.sin(slow * 0.5 + s.phase) * 0.4, s.at[1] + slow * 0.16, s.at[2]], DRIFT);
        balls.push({ x: q.x, y: q.y, z: q.z, r: Math.max(0.7, s.r * unit * q.near), colour: LIQUID_COLOURS.RIM.map((n) => 0.55 + n * 0.45), haze: 0.1, kind: KIND.speck });
      }
    }

    // Warm light where the new bonds form
    const [from, to] = TIME.transfer, peak = (from + to) / 2 + 0.12;
    const spot = project([0.6, -0.75, 0], 1);
    renderer.render({
      balls, sticks, shadowing,
      centre: [cx, cy], scale: f, time: slow,
      light: span(t, ...TIME.light), daylight: span(t, TIME.lights[0] - 0.1, TIME.lights[1] - 0.15), bend: clamp(pull * 6),
      tube: [X(TUBE.liquidLeft), X(TUBE.liquidRight)],
      focus: CAMERA.sharp(t) * unit, aperture: 0.052 / unit,
      glow: [spot.x, spot.y, 2.3 * unit, Math.exp(-(((t - peak) / 0.3) ** 2))],
    }, quality);
  };

  const frame = (t: number) => {
    // Zoom by equal steps of scale, so the pull-back looks steady
    const pull = span(t, PULL, HOLD), glide = span(t, GLIDE, END);
    const zoom = glide ? zoom1 * (zoom2 / zoom1) ** glide : zoom0 * (zoom1 / zoom0) ** pull;
    const shift = clamp((1 / zoom - 1 / zoom0) / (1 / zoom1 - 1 / zoom0));
    const focus = { x: mix(START.x, LOGO.w / 2, shift), y: mix(START.y, LOGO.h / 2, shift) };
    const at = { x: mix(mix(W / 2, middle.x, pull), end.x, glide), y: mix(mix(H / 2, middle.y, pull), end.y, glide) };
    const X = (x: number) => at.x + (x - focus.x) * zoom;
    const Y = (y: number) => at.y + (y - focus.y) * zoom;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const alive = clamp((zoom / zoom1 - 1.4) / 2.6); // the living tube fades into the one printed in the logo as it gets small
    const tube = () => {
      const r = ((TUBE.right - TUBE.left) / 2) * zoom;
      ctx.beginPath();
      ctx.moveTo(X(TUBE.left), Y(TUBE.top + 5));
      ctx.lineTo(X(TUBE.left), Y(TUBE.bottom) - r);
      ctx.arc(X(TUBE.left) + r, Y(TUBE.bottom) - r, r, Math.PI, 0, true);
      ctx.lineTo(X(TUBE.right), Y(TUBE.top + 5));
      ctx.quadraticCurveTo(X(TUBE.lipRight + 1), Y(TUBE.top + 4), X(TUBE.lipRight - 1.5), Y(TUBE.top));
      ctx.lineTo(X(TUBE.lipLeft + 1.5), Y(TUBE.top));
      ctx.quadraticCurveTo(X(TUBE.lipLeft - 1), Y(TUBE.top + 4), X(TUBE.left), Y(TUBE.top + 5));
      ctx.closePath();
    };
    // Colour steps across the glass, from its left wall to its right
    const across = (...stops: [number, string][]) => {
      const fill = ctx.createLinearGradient(X(TUBE.left), 0, X(TUBE.right), 0);
      for (const [at, colour] of stops) fill.addColorStop(at, colour);
      return fill;
    };

    if (pull > 0) {
      // The logo; only the part on screen is drawn. Out of focus it goes through a small copy and comes back soft.
      const k = logo.naturalWidth / LOGO.w, blur = 1 + 22 * (1 - span(t, ...TIME.sharpen));
      const x0 = Math.max(0, focus.x - at.x / zoom), y0 = Math.max(0, focus.y - at.y / zoom);
      const x1 = Math.min(LOGO.w, focus.x + (W - at.x) / zoom), y1 = Math.min(LOGO.h, focus.y + (H - at.y) / zoom);
      const w = (x1 - x0) * zoom, h = (y1 - y0) * zoom;
      ctx.imageSmoothingQuality = 'high';
      if (blur > 1.05) {
        const sw = Math.ceil((w * dpr) / blur), sh = Math.ceil((h * dpr) / blur);
        soft.width = sw; soft.height = sh;
        softCtx.imageSmoothingQuality = 'high';
        softCtx.drawImage(logo, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, 0, 0, sw, sh);
        ctx.drawImage(soft, 0, 0, sw, sh, X(x0), Y(y0), w, h);
      } else {
        ctx.shadowColor = `rgba(0, 0, 0, ${0.4 * clamp((pull - 0.97) / 0.03)})`; ctx.shadowBlur = 24 * dpr; ctx.shadowOffsetY = 8 * dpr;
        ctx.drawImage(logo, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, X(x0), Y(y0), w, h);
        ctx.shadowColor = 'transparent';
      }
      if (alive) {
        ctx.globalAlpha = alive;
        tube();
        ctx.fillStyle = across([0, '#b9c8d9'], [0.05, '#f4f8fb'], [0.5, '#ffffff'], [0.95, '#eef3f8'], [1, '#a9bacd']); ctx.fill();
        ctx.strokeStyle = '#1d2f63'; ctx.lineWidth = Math.max(1, 0.3 * zoom); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // Night over the logo. The light spreads out from the tube.
      const night = 1 - span(t, ...TIME.lights);
      ctx.globalCompositeOperation = 'source-atop';
      if (night > 0) {
        const blue = `${mix(20, 5, night)}, ${mix(62, 13, night)}, ${mix(150, 28, night)}`; // bluer as it lifts, or the white logo turns grey
        const dark = ctx.createRadialGradient(X(START.x), Y(START.y), 0, X(START.x), Y(START.y), Math.max(W, H) * 0.8);
        dark.addColorStop(0, `rgba(${blue}, ${0.93 * night ** 1.3})`); dark.addColorStop(1, `rgba(${blue}, ${0.99 * night ** 0.55})`);
        ctx.fillStyle = dark; ctx.fillRect(0, 0, W, H);
      }
      const gleam = clamp((t - TIME.gleam[0]) / (TIME.gleam[1] - TIME.gleam[0]));
      if (gleam > 0 && gleam < 1) {
        const size = LOGO.w * zoom, x = X(0) + mix(-0.5, 1.5, gleam) * size;
        const shine = ctx.createLinearGradient(x - size * 0.13, 0, x + size * 0.13, size * 0.1);
        shine.addColorStop(0, 'rgba(255, 255, 255, 0)'); shine.addColorStop(0.5, 'rgba(255, 255, 255, 0.75)'); shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = shine; ctx.fillRect(0, 0, W, H);
      }
      // The photo behind comes out of the dark
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = `rgba(${NIGHT}, ${1 - span(t, ...TIME.photo)})`; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (!alive) return;

    // Liquid: its surface climbs a little at the glass and rocks as the camera leaves. Everything inside is cut to its shape.
    const rl = ((TUBE.liquidRight - TUBE.liquidLeft) / 2) * zoom;
    const surface = (u: number) => Y(TUBE.liquidTop + 1.2 - 1.5 * u ** 4 + u * Math.sin(t * 3.2) * 0.55);
    ctx.save();
    ctx.globalAlpha = alive;
    ctx.beginPath();
    for (let n = 0; n <= 40; n++) ctx.lineTo(X(mix(TUBE.liquidLeft, TUBE.liquidRight, n / 40)), surface(n / 20 - 1));
    ctx.lineTo(X(TUBE.liquidRight), Y(TUBE.liquidBottom) - rl);
    ctx.arc(X(TUBE.liquidRight) - rl, Y(TUBE.liquidBottom) - rl, rl, 0, Math.PI);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    film(t, X, Y, zoom / zoom0, pull);
    ctx.drawImage(renderer.canvas, 0, 0, W, H);
    ctx.restore();
    if (pull > 0) {
      // The far side of the surface, seen through the glass: makes the liquid round
      ctx.beginPath();
      for (let n = 0; n <= 40; n++) ctx.lineTo(X(mix(TUBE.liquidLeft, TUBE.liquidRight, n / 40)), surface(n / 20 - 1));
      for (let n = 40; n >= 0; n--) { const u = n / 20 - 1; ctx.lineTo(X(mix(TUBE.liquidLeft, TUBE.liquidRight, n / 40)), surface(u) - Math.sqrt(1 - u * u) * 2.6 * zoom); }
      ctx.fillStyle = across([0, 'rgba(150, 200, 70, 0.85)'], [0.4, 'rgba(205, 235, 130, 0.9)'], [1, 'rgba(70, 130, 80, 0.85)']); ctx.fill();
      // Glass: darker where it curves away, a bright line down each side
      tube();
      ctx.globalAlpha = alive * clamp(pull * 12);
      ctx.fillStyle = across([0, 'rgba(6, 20, 40, 0.6)'], [0.07, 'rgba(6, 20, 40, 0.34)'], [0.2, 'rgba(6, 20, 40, 0)'], [0.78, 'rgba(6, 20, 40, 0)'], [0.93, 'rgba(6, 20, 40, 0.4)'], [1, 'rgba(6, 20, 40, 0.65)']); ctx.fill();
      ctx.fillStyle = across([0.1, 'rgba(255, 255, 255, 0)'], [0.14, 'rgba(255, 255, 255, 0.5)'], [0.19, 'rgba(255, 255, 255, 0.42)'], [0.23, 'rgba(255, 255, 255, 0)'], [0.87, 'rgba(255, 255, 255, 0)'], [0.895, 'rgba(255, 255, 255, 0.32)'], [0.92, 'rgba(255, 255, 255, 0)']); ctx.fill();
      ctx.strokeStyle = 'rgba(190, 215, 255, 0.55)'; ctx.lineWidth = Math.max(1, 0.12 * zoom); ctx.stroke();
    }
    ctx.restore();
  };

  let t = 0, last = 0, frames = 0, since = 0, counted = 0, landed = false;
  const finish = () => { renderer.dispose(); on.end(); };
  let raf = requestAnimationFrame(function tick(now) {
    // A slow or hidden tab pauses the film instead of skipping it
    if (last) t += Math.min(0.05, (now - last) / 1000);
    // Every 10 frames (or half a second): too slow, so draw less; hopeless, or under about 15 frames a second
    // with the least, show the page instead
    // The first frames also prepare the graphics card, and a gap of a second means the tab was hidden: neither counts.
    frames++;
    if (frames <= 3 || now - last > 1000) { since = now; counted = 0; }
    else if (++counted === 10 || (counted > 3 && now - since > 500)) {
      const each = (now - since) / counted;
      since = now; counted = 0;
      if (each > 200 || (each > 66 && quality === 0)) return finish();
      if (each > 36 && quality > 0) quality--;
    }
    last = now;
    // Wait inside the tube until the logo picture has arrived
    if (t > PULL && !logo.naturalWidth) { if (logo.complete) return finish(); t = PULL; }
    canvas.dataset.quality = String(quality);
    frame(Math.min(t, END));
    if (frames === 1) on.firstFrame();
    if (!landed && t > GLIDE + 0.55) { landed = true; on.landing(); }
    if (t >= END) return finish();
    raf = requestAnimationFrame(tick);
  });
  const lost = () => { cancelAnimationFrame(raf); on.end(); };
  renderer.canvas.addEventListener('webglcontextlost', lost);
  return () => { cancelAnimationFrame(raf); renderer.canvas.removeEventListener('webglcontextlost', lost); renderer.dispose(); };
}
