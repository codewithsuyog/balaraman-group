// The home page intro film, drawn on a canvas (loaded only when it plays).
// Inside the logo's test tube a pincer catalyst adds H2 to CO2 and gives formic acid (CO2 + H2 -> HCOOH): H2 splits
// between metal and nitrogen, the hydride goes to carbon and the N-H proton to oxygen, and the catalyst is free again.
// The camera then pulls back through the glass until the whole logo shows, and the logo glides to its place.
// Shapes use typical bond lengths and angles in angstroms; this is an illustration, not a calculated pathway.
import { createMoleculeRenderer, type Ball, type Stick } from './moleculeRenderer';

type Vec = [number, number, number];
type Atom = { el: string; p: Vec; a?: number };
type Bond = { i: number; j: number; order?: number; a?: number };
type Molecule = { atoms: Atom[]; bonds: Bond[] };

const LOGO = { w: 277, h: 320, src: '/images/lab-logo-hex-2304.webp' };
// The test tube in the logo, in logo units (traced from the artwork)
const TUBE = { left: 108.1, right: 128.8, top: 100.2, bottom: 200.3, lipLeft: 104.5, lipRight: 132.5, liquidLeft: 109.4, liquidRight: 128.1, liquidTop: 135.5, liquidBottom: 199.3 };
const START = { x: (TUBE.liquidLeft + TUBE.liquidRight) / 2, y: 172 };
// Seconds: pull back, hold the large logo, glide to its place
const PULL = 3.5, HOLD = 5.3, GLIDE = 5.7, END = 6.5;

const rgb = (hex: string) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255);
const ELEMENTS: Record<string, { r: number; colour: number[] }> = {
  H: { r: 0.27, colour: rgb('#eef1f0') },
  C: { r: 0.4, colour: rgb('#3a3f45') },
  O: { r: 0.39, colour: rgb('#d8301f') },
  N: { r: 0.39, colour: rgb('#3560d8') },
  P: { r: 0.48, colour: rgb('#e8862a') },
  M: { r: 0.66, colour: rgb('#8f6fc4') },
};
const STICK = { r: 0.105, colour: rgb('#c3c9c8') };
// Colour of distant things on the left and right of the liquid
const HAZE = [rgb('#5d9a38'), rgb('#1f5c42')];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };
const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixVec = (a: Vec, b: Vec, k: number): Vec => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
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
  const split = span(t, 0.9, 1.65), transfer = span(t, 1.75, 2.6), part = span(t, 2.45, 3.9);
  const metal: Vec = [-0.4, -2.95 - part * 7, -part * 3];
  const breathe = Math.sin(t * 2.2) * 0.04;
  // H2 comes down between metal and nitrogen, opens, and its two atoms settle on them
  const above: Vec = mixVec([3.4, 4.6, 2.2], [0.65, -1.15, 0], span(t, -0.5, 1.15));
  const tilt = mix(1.1, 0, span(t, 0, 1.1));
  const offset: Vec = [0.37 * Math.cos(tilt), 0.37 * Math.sin(tilt), 0];
  const hydride = mixVec(mixVec(add(above, [-offset[0], -offset[1], 0]), [-0.4, -1.35, 0], split), [-0.39, -1.02, 0], transfer);
  const proton = mixVec(mixVec(add(above, offset), [1.8, -1.97, 0], split), [1.61, -0.93, 0], transfer);
  // CO2 arrives over them and bends as it takes the hydrogens
  const c = mixVec([-5.4, 2.9, -1.5], [0, 0.35 * (1 - transfer) + breathe, 0], span(t, -0.3, 1.8));
  const roll = mix(0.5, 0, span(t, 0, 1.8));
  const o1 = add(c, mixVec([-1.16 * Math.cos(roll), 1.16 * Math.sin(roll), 0], [-0.69, 0.98, 0], transfer));
  const o2 = add(c, mixVec([1.16 * Math.cos(roll), -1.16 * Math.sin(roll), 0], [1.34, 0, 0], transfer));
  // Afterwards the O-H turns about the C-O bond to its usual side
  const turn = span(t, 2.7, 3.5) * Math.PI;
  const settled: Vec = [proton[0], proton[1] * Math.cos(turn), -proton[1] * Math.sin(turn)];
  const old = 1 - clamp((transfer - 0.15) * 1.8), fresh = clamp((transfer - 0.25) * 1.5);
  return {
    atoms: [
      { el: 'C', p: c }, { el: 'O', p: o1 }, { el: 'O', p: o2 }, { el: 'H', p: hydride }, { el: 'H', p: settled },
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

/** A soft round bubble, drawn once and reused */
function bubblePicture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const film = g.createRadialGradient(64, 64, 30, 64, 64, 62);
  film.addColorStop(0, 'rgba(230,255,200,0.02)'); film.addColorStop(0.78, 'rgba(225,255,190,0.1)'); film.addColorStop(0.95, 'rgba(240,255,215,0.5)'); film.addColorStop(1, 'rgba(240,255,215,0)');
  g.fillStyle = film; g.fillRect(0, 0, 128, 128);
  for (const [x, y, r, a] of [[42, 38, 15, 0.85], [88, 92, 20, 0.22]]) {
    const shine = g.createRadialGradient(x, y, 0, x, y, r);
    shine.addColorStop(0, `rgba(255,255,255,${a})`); shine.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = shine; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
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

  const renderer = createMoleculeRenderer(W, H, dpr);
  if (!renderer) { on.end(); return () => {}; }
  const bubble = bubblePicture();
  // Small canvases that soften what is out of focus: drawn small, shown large
  const soft = [0, 1].map(() => document.createElement('canvas'));
  const logo = new Image();
  logo.src = LOGO.src;

  // Camera: pixels per logo unit at the start (liquid fills the screen), for the large logo, and at its final place
  const zoom0 = Math.max((W * 1.12) / (TUBE.liquidRight - TUBE.liquidLeft), (H * 1.1) / 50);
  const zoom1 = Math.min((H * 0.7) / LOGO.h, (W * 0.84) / LOGO.w);
  const zoom2 = place.width / LOGO.w;
  const middle = { x: W / 2, y: H * 0.53 };
  const end = { x: place.left - box.left + place.width / 2, y: place.top - box.top + place.height / 2 };
  const angstrom = Math.min(W * 0.125, H * 0.098); // size of the reaction on screen

  // Molecules drifting through the whole liquid. Fixed seed: the film is the same every time.
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const liquidHeight = (TUBE.liquidBottom - TUBE.liquidTop) * zoom0;
  const surface = (TUBE.liquidTop - START.y) * zoom0;
  const columns = W > 700 ? 6 : 4, cell = { w: (W * 1.2) / columns, h: H / 4 };
  const drifting = Array.from({ length: columns * Math.ceil(liquidHeight / cell.h) }, (_, n) => {
    const x = ((n % columns) + 0.1 + random() * 0.8 - columns / 2) * cell.w;
    const y = surface + (Math.floor(n / columns) + 0.1 + random() * 0.8) * cell.h;
    const central = Math.abs(x) < angstrom * 5.2 && Math.abs(y) < H * 0.6;
    return {
      shape: DRIFTING[Math.floor(random() * DRIFTING.length)],
      x, y,
      depth: central ? random() * 0.3 : random(), // 0 far, 1 near; only far ones behind the reaction
      angle: [random() * 6, random() * 6, random() * 6] as Vec,
      spin: [(random() - 0.5) * 0.9, (random() - 0.5) * 0.9, (random() - 0.5) * 0.5] as Vec,
      dx: (random() - 0.5) * 36,
      dy: -8 - random() * 22,
    };
  });
  // A few very close to the lens, out of focus, framing the picture
  const close = ([[-0.56, 0.42, 3], [0.57, -0.4, 4], [0.5, 0.56, 5]] as const).map(([x, y, shape], n) => ({
    shape: DRIFTING[shape], x: x * W, y: y * H, angle: [n * 2, n + 1, n * 3] as Vec, spin: [0.25, -0.3, 0.1] as Vec,
  }));
  const bubbles = Array.from({ length: 60 }, () => ({ x: (random() - 0.5) * W, y: surface + random() * liquidHeight, r: 2 + random() ** 3 * 17, up: 30 + random() * 70, sway: random() * 6 }));

  // Turns a molecule and adds its balls and sticks to the lists
  const put = (balls: Ball[], sticks: Stick[], m: Molecule, cx: number, cy: number, cz: number, size: number, angle: Vec, haze: number) => {
    const [sx, cxr, sy, cyr, sz, cz0] = [Math.sin(angle[0]), Math.cos(angle[0]), Math.sin(angle[1]), Math.cos(angle[1]), Math.sin(angle[2]), Math.cos(angle[2])];
    const points = m.atoms.map(({ p: [x, y, z] }) => {
      const x1 = x * cz0 - y * sz, y1 = x * sz + y * cz0;
      const x2 = x1 * cyr + z * sy, z1 = z * cyr - x1 * sy;
      const y2 = y1 * cxr - z1 * sx, z2 = y1 * sx + z1 * cxr;
      const near = 14 / (14 - z2); // perspective
      return { x: cx + x2 * size * near, y: cy - y2 * size * near, z: cz + z2 * size, near };
    });
    m.atoms.forEach((a, n) => {
      const q = points[n], { r, colour } = ELEMENTS[a.el];
      balls.push({ x: q.x, y: q.y, z: q.z, r: r * size * q.near, colour, haze });
    });
    for (const { i, j, order = 1, a = 1 } of m.bonds) {
      if (a <= 0.02) continue;
      const p = points[i], q = points[j];
      const length = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = -(q.y - p.y) / length, ny = (q.x - p.x) / length;
      const r = STICK.r * size * ((p.near + q.near) / 2);
      const stick = (shift: number, width: number) => sticks.push({
        a: [p.x + nx * shift * size, p.y + ny * shift * size, p.z], b: [q.x + nx * shift * size, q.y + ny * shift * size, q.z], r: r * width, colour: STICK.colour, haze,
      });
      if (order > 2) { stick(-0.2, 0.55); stick(0, 0.55); stick(0.2, 0.55); continue; }
      const second = order - 1; // 0 single, 1 double
      stick(0.15 * second, mix(1, 0.72, second) * a);
      if (second > 0.03) stick(-0.15 * second, 0.72 * second * a);
    }
  };
  // Renders a list and lays it on the film. blur 1 is sharp; larger values are softer.
  const lay = (balls: Ball[], sticks: Stick[], blur: number, alpha: number) => {
    if (!balls.length || alpha <= 0) return;
    const { w, h } = renderer.render(balls, sticks, HAZE, blur);
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingQuality = 'high';
    if (blur < 1.5) ctx.drawImage(renderer.canvas, 0, renderer.canvas.height - h, w, h, 0, 0, W, H);
    else {
      const [one, two] = soft;
      one.width = w; one.height = h; two.width = w; two.height = h;
      one.getContext('2d')!.drawImage(renderer.canvas, 0, renderer.canvas.height - h, w, h, 0, 0, w, h);
      // Average of nine shifted copies, so the enlargement is smooth and not blocky
      const g = two.getContext('2d')!;
      let n = 0;
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { n++; g.globalAlpha = 1 / n; g.globalCompositeOperation = n === 1 ? 'copy' : 'source-over'; g.drawImage(one, dx, dy); }
      ctx.drawImage(two, 0, 0, w, h, 0, 0, W, H);
    }
    ctx.globalAlpha = 1;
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

    // The logo itself; only the part on screen is drawn
    if (pull > 0) {
      const k = logo.naturalWidth / LOGO.w;
      const x0 = Math.max(0, focus.x - at.x / zoom), y0 = Math.max(0, focus.y - at.y / zoom);
      const x1 = Math.min(LOGO.w, focus.x + (W - at.x) / zoom), y1 = Math.min(LOGO.h, focus.y + (H - at.y) / zoom);
      ctx.imageSmoothingQuality = 'high';
      if (pull === 1) { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24 * dpr; ctx.shadowOffsetY = 8 * dpr; }
      ctx.drawImage(logo, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, X(x0), Y(y0), (x1 - x0) * zoom, (y1 - y0) * zoom);
      ctx.shadowColor = 'transparent';
    }

    // The living test tube, fading into the one printed in the logo as it gets small
    const alive = clamp((zoom / zoom1 - 1.4) / 2.6);
    if (!alive) return;
    ctx.save();
    ctx.globalAlpha = alive;
    const r = ((TUBE.right - TUBE.left) / 2) * zoom;
    if (pull > 0) {
      ctx.beginPath();
      ctx.moveTo(X(TUBE.left), Y(TUBE.top + 5));
      ctx.lineTo(X(TUBE.left), Y(TUBE.bottom) - r);
      ctx.arc(X(TUBE.left) + r, Y(TUBE.bottom) - r, r, Math.PI, 0, true);
      ctx.lineTo(X(TUBE.right), Y(TUBE.top + 5));
      ctx.quadraticCurveTo(X(TUBE.lipRight + 1), Y(TUBE.top + 4), X(TUBE.lipRight - 1.5), Y(TUBE.top));
      ctx.lineTo(X(TUBE.lipLeft + 1.5), Y(TUBE.top));
      ctx.quadraticCurveTo(X(TUBE.lipLeft - 1), Y(TUBE.top + 4), X(TUBE.left), Y(TUBE.top + 5));
      ctx.closePath();
      const glass = ctx.createLinearGradient(X(TUBE.left), 0, X(TUBE.right), 0);
      glass.addColorStop(0, '#c9d6e4'); glass.addColorStop(0.07, '#f4f8fb'); glass.addColorStop(0.5, '#ffffff'); glass.addColorStop(0.93, '#eef3f8'); glass.addColorStop(1, '#b9c8d9');
      ctx.fillStyle = glass; ctx.fill();
      ctx.strokeStyle = '#1d2f63'; ctx.lineWidth = Math.max(1, 0.3 * zoom); ctx.stroke();
    }

    // Liquid, with a moving surface. Everything inside is cut to its shape.
    const rl = ((TUBE.liquidRight - TUBE.liquidLeft) / 2) * zoom;
    ctx.beginPath();
    for (let n = 0; n <= 40; n++) {
      const x = mix(TUBE.liquidLeft, TUBE.liquidRight, n / 40);
      ctx.lineTo(X(x), Y(TUBE.liquidTop + Math.sin(n / 6.2 + t * 2.4) * 1.5));
    }
    ctx.lineTo(X(TUBE.liquidRight), Y(TUBE.liquidBottom) - rl);
    ctx.arc(X(TUBE.liquidRight) - rl, Y(TUBE.liquidBottom) - rl, rl, 0, Math.PI);
    ctx.closePath();
    const green = ctx.createLinearGradient(X(TUBE.liquidLeft), 0, X(TUBE.liquidRight), 0);
    ['#3f7d33', '#528f35', '#5f9c38', '#5c9739', '#4a853b', '#35703d', '#24593f', '#17463c'].forEach((colour, n) => green.addColorStop(n / 7, colour));
    ctx.fillStyle = green;
    ctx.fill();
    ctx.clip();
    // Inside the tube: light falling from the upper left, deep green at the edges
    const f = zoom / zoom0;
    const cx = X(START.x), cy = Y(START.y);
    const inside = alive * (1 - pull);
    const wash = (x: number, y: number, radius: number, stops: [number, string][]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      stops.forEach(([at0, colour]) => g.addColorStop(at0, colour));
      ctx.globalAlpha = inside; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    const reach = Math.hypot(W, H) * 0.62 * f;
    wash(cx, cy, reach, [[0, 'rgba(4,34,26,0)'], [0.35, 'rgba(4,34,26,0.14)'], [0.65, 'rgba(4,34,26,0.42)'], [1, 'rgba(3,26,22,0.82)']]);
    wash(cx - W * 0.2 * f, cy - H * 0.34 * f, reach * 1.05, [[0, 'rgba(214,246,140,0.6)'], [0.25, 'rgba(190,232,112,0.32)'], [0.6, 'rgba(150,205,90,0.08)'], [1, 'rgba(150,205,90,0)']]);

    // Slow camera: a gentle push in, and near things move more than far ones
    const push = 1 + 0.07 * span(t, 0, PULL);
    const pan = (Math.min(t, PULL + 1) - 1.5) * 16;
    const layers = [0, 1].map(() => ({ balls: [] as Ball[], sticks: [] as Stick[] }));
    for (const m of drifting) {
      const parallax = mix(0.3, 1.5, m.depth);
      const x = cx + ((m.x + m.dx * t) * push - pan * parallax) * f, y = cy + (m.y + m.dy * t) * push * f;
      const size = angstrom * mix(0.2, 0.72, m.depth) * f, margin = size * 3.5;
      if (size < 0.3 || x < -margin || x > W + margin || y < -margin || y > H + margin) continue;
      const layer = layers[m.depth < 0.42 ? 0 : 1];
      put(layer.balls, layer.sticks, m.shape, x, y, -2500 + m.depth * 1200, size, [m.angle[0] + m.spin[0] * t, m.angle[1] + m.spin[1] * t, m.angle[2] + m.spin[2] * t], mix(0.78, 0.12, m.depth));
    }
    lay(layers[0].balls, layers[0].sticks, Math.max(1, Math.min(5, W / 150) * f * dpr), alive);

    for (const b of bubbles) {
      const x = cx + (b.x + Math.sin(t * 1.6 + b.sway) * 7 - pan * 0.8) * f, y = cy + (b.y - b.up * t) * f, size = b.r * f;
      if (size < 0.4 || y < -size || y > H + size) continue;
      ctx.globalAlpha = alive * 0.8;
      ctx.drawImage(bubble, x - size, y - size, size * 2, size * 2);
    }
    ctx.globalAlpha = 1;

    // The reaction, in focus. Once formed, formic acid comes forward and turns slowly.
    const formed = span(t, 2.5, 3.7);
    put(layers[1].balls, layers[1].sticks, reaction(t), cx - mix(0.35, 0.5, formed) * angstrom * f, cy - mix(1.75, 0, formed) * angstrom * f, 0, angstrom * push * mix(1, 1.7, formed) * f,
      [mix(0.3, 0.2, formed), -0.62 + t * 0.14, mix(0.04, 0.12, formed)], 0);
    lay(layers[1].balls, layers[1].sticks, 1, alive);

    if (f > 0.5) {
      const lens = { balls: [] as Ball[], sticks: [] as Stick[] };
      for (const m of close) put(lens.balls, lens.sticks, m.shape, cx + (m.x - pan * 3.2) * push * f, cy + (m.y - t * 14) * f, 0, angstrom * 1.35 * f, [m.angle[0] + m.spin[0] * t, m.angle[1] + m.spin[1] * t, m.angle[2] + m.spin[2] * t], 0.35);
      lay(lens.balls, lens.sticks, Math.min(15, W / 62) * dpr, clamp((f - 0.5) * 4) * 0.9);
    }
    ctx.restore();
  };

  let t = 0, last = 0, frames = 0, began = 0, landed = false;
  const finish = () => { renderer.dispose(); on.end(); };
  let raf = requestAnimationFrame(function tick(now) {
    // A slow or hidden tab pauses the film instead of skipping it
    if (last) t += Math.min(0.05, (now - last) / 1000);
    // Too slow to look good (under about 15 frames a second): show the page instead
    if (++frames === 20 && now - began > 1300 && !document.hidden) return finish();
    if (frames === 1) began = now;
    last = now;
    // Wait inside the tube until the logo picture has arrived
    if (t > PULL && !logo.naturalWidth) { if (logo.complete) return finish(); t = PULL; }
    frame(Math.min(t, END));
    if (frames === 1) on.firstFrame();
    if (!landed && t > GLIDE + 0.55) { landed = true; on.landing(); }
    if (t >= END) return finish();
    raf = requestAnimationFrame(tick);
  });
  return () => { cancelAnimationFrame(raf); renderer.dispose(); };
}
