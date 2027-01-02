// The home page intro film, drawn on a canvas (loaded only when it plays).
// Inside the logo's test tube: H2 splits on a metal catalyst and adds to CO2, giving formic acid (CO2 + H2 -> HCOOH).
// The camera then pulls back through the glass until the whole logo shows, and the logo glides to its place.
// Atom positions are real bond lengths and angles in angstroms; the movement between them is only drawn.

type Vec = [number, number, number];
type Atom = { el: string; p: Vec; a?: number };
type Bond = { i: number; j: number; order?: number; a?: number };
type Molecule = { atoms: Atom[]; bonds: Bond[] };

const LOGO = { w: 277, h: 320, src: '/images/lab-logo-hex-1330.webp' };
// The test tube in the logo, in logo units (traced from the artwork)
const TUBE = { left: 108.1, right: 128.8, top: 100.2, bottom: 200.3, lipLeft: 104.5, lipRight: 132.5, liquidLeft: 109.4, liquidRight: 128.1, liquidTop: 135.5, liquidBottom: 199.3 };
const START = { x: (TUBE.liquidLeft + TUBE.liquidRight) / 2, y: 172 };
// Seconds: pull back, hold the large logo, glide to its place
const PULL = 2.7, HOLD = 4.4, GLIDE = 4.85, END = 5.65;

const RADIUS: Record<string, number> = { H: 0.3, C: 0.44, O: 0.42, M: 0.62, L: 0.24 };
const COLOURS: Record<string, [string, string, string]> = {
  H: ['#ffffff', '#dfe4e6', '#7f8a90'],
  C: ['#8d959b', '#2b3035', '#07090b'],
  O: ['#ffb3a3', '#d93a24', '#6b1208'],
  M: ['#dcecff', '#2f6fc0', '#0a2a5c'],
  L: ['#eaf2fb', '#8fa9c4', '#3c5470'],
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixVec = (a: Vec, b: Vec, k: number): Vec => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
// From a to b by way of c
const arc = (a: Vec, c: Vec, b: Vec, k: number) => mixVec(mixVec(a, c, k), mixVec(c, b, k), k);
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

// The reaction in the middle at time t. Hydride goes to carbon and proton to oxygen; the catalyst leaves unchanged.
function reaction(t: number): Molecule {
  const arrive = span(t, 0, 1);
  const split = span(t, 0.85, 1.25);
  const transfer = span(t, 1.3, 2);
  const leave = span(t, 1.9, 2.7);
  const co2 = mixVec([-4.2, 2.6, -1], [0, 0, 0], arrive);
  const metal = add(mixVec([1.2, -6, 1], [0.6, -2.6, 0], arrive), [leave * 1.5, -leave * 4.5, leave]);
  const h2 = mixVec([6, 0.8, 1.5], add(metal, [0.25, 1.45, 0]), arrive);
  const ha = mixVec(add(h2, [-0.37, 0, 0]), add(metal, [-0.85, 1.3, 0]), split);
  const hb = mixVec(add(h2, [0.37, 0, 0]), add(metal, [1.25, 1, 0]), split);
  const c = co2;
  const o1 = add(co2, mixVec([-1.16, 0, 0], [-0.69, 0.98, 0], transfer));
  const o2 = add(co2, mixVec([1.16, 0, 0], [1.34, 0, 0], transfer));
  const held = 1 - clamp(transfer * 1.8 - 0.3);
  return {
    atoms: [
      { el: 'C', p: c }, { el: 'O', p: o1 }, { el: 'O', p: o2 },
      { el: 'H', p: transfer ? mixVec([-0.25, -1.3, 0], [-0.39, -1.02, 0], transfer) : ha },
      { el: 'H', p: transfer ? arc([1.85, -1.6, 0], [2.9, -0.2, 0.5], [1.61, 0.93, 0], transfer) : hb },
      { el: 'M', p: metal },
      ...([[-1.5, -0.5, 0.9], [1.5, -0.6, 0.9], [0.1, -0.7, -1.7], [0, -1.75, 0.2]] as Vec[]).map((v): Atom => ({ el: 'L', p: add(metal, v) })),
    ],
    bonds: [
      { i: 0, j: 1, order: 2 },
      { i: 0, j: 2, order: 2 - transfer },
      { i: 3, j: 4, a: 1 - split },
      { i: 5, j: 3, a: split * held }, { i: 5, j: 4, a: split * (1 - clamp(transfer * 4)) },
      { i: 0, j: 3, a: clamp(transfer * 2 - 0.5) }, { i: 2, j: 4, a: clamp(transfer * 3 - 1.3) },
      ...[6, 7, 8, 9].map((j) => ({ i: 5, j })),
    ],
  };
}

function ball(el: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d')!;
  const [light, base, dark] = COLOURS[el];
  const body = g.createRadialGradient(56, 50, 4, 80, 80, 79);
  body.addColorStop(0, light); body.addColorStop(0.45, base); body.addColorStop(1, dark);
  g.fillStyle = body;
  g.beginPath(); g.arc(80, 80, 79, 0, 7); g.fill();
  const shine = g.createRadialGradient(54, 46, 0, 54, 46, 26);
  shine.addColorStop(0, 'rgba(255,255,255,0.9)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = shine;
  g.beginPath(); g.arc(54, 46, 26, 0, 7); g.fill();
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

  const balls = Object.fromEntries(Object.keys(COLOURS).map((el) => [el, ball(el)]));
  const logo = new Image();
  logo.src = LOGO.src;

  // Camera: pixels per logo unit at the start (liquid fills the screen), for the large logo, and at its final place
  const zoom0 = Math.max((W * 1.12) / (TUBE.liquidRight - TUBE.liquidLeft), (H * 1.1) / 50);
  const zoom1 = Math.min((H * 0.7) / LOGO.h, (W * 0.84) / LOGO.w);
  const zoom2 = place.width / LOGO.w;
  const middle = { x: W / 2, y: H * 0.53 };
  const end = { x: place.left - box.left + place.width / 2, y: place.top - box.top + place.height / 2 };
  const angstrom = Math.min(W * 0.15, H * 0.135); // size of the reaction on screen

  // Molecules drifting through the whole liquid, far ones first. Fixed seed: the film is the same every time.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const liquidHeight = (TUBE.liquidBottom - TUBE.liquidTop) * zoom0;
  const columns = W > 700 ? 5 : 3, cell = { w: (W * 1.15) / columns, h: H / 3 };
  const drifting = Array.from({ length: columns * Math.ceil(liquidHeight / cell.h) }, (_, n) => {
    const x = ((n % columns) + 0.15 + random() * 0.7 - columns / 2) * cell.w;
    const y = (TUBE.liquidTop - START.y) * zoom0 + (Math.floor(n / columns) + 0.15 + random() * 0.7) * cell.h;
    const central = Math.abs(x) < angstrom * 4.6 && Math.abs(y) < H * 0.55;
    return {
      shape: DRIFTING[Math.floor(random() * DRIFTING.length)],
      x, y,
      depth: central ? random() * 0.1 : random(), // only faint, far ones behind the reaction
      angle: [random() * 6, random() * 6, random() * 6] as Vec,
      spin: [(random() - 0.5) * 1.4, (random() - 0.5) * 1.4, (random() - 0.5) * 0.7] as Vec,
      dx: (random() - 0.5) * 50,
      dy: -12 - random() * 34,
    };
  }).sort((a, b) => a.depth - b.depth);
  const bubbles = Array.from({ length: 46 }, () => ({ x: (random() - 0.5) * W, y: (TUBE.liquidTop - START.y) * zoom0 + random() * liquidHeight, r: 3 + random() ** 3 * 26, up: 40 + random() * 90 }));

  const draw = (m: Molecule, cx: number, cy: number, size: number, angle: Vec, alpha: number) => {
    const [sx, cxr, sy, cyr, sz, cz] = [Math.sin(angle[0]), Math.cos(angle[0]), Math.sin(angle[1]), Math.cos(angle[1]), Math.sin(angle[2]), Math.cos(angle[2])];
    const points = m.atoms.map(({ p: [x, y, z] }) => {
      const x1 = x * cz - y * sz, y1 = x * sz + y * cz;
      const y2 = y1 * cxr - z * sx, z1 = y1 * sx + z * cxr;
      const x2 = x1 * cyr + z1 * sy, z2 = z1 * cyr - x1 * sy;
      const near = 9 / (9 - z2); // perspective
      return { x: cx + x2 * size * near, y: cy - y2 * size * near, z: z2, near };
    });
    const parts: { z: number; paint: () => void }[] = [];
    m.atoms.forEach((a, n) => {
      const q = points[n], r = RADIUS[a.el] * size * q.near;
      parts.push({ z: q.z, paint: () => ctx.drawImage(balls[a.el], q.x - r, q.y - r, r * 2, r * 2) });
    });
    for (const { i, j, order = 1, a = 1 } of m.bonds) {
      if (a <= 0) continue;
      // Cut the bond where it enters each ball, in 3D, so its end never shows on top of the atom
      const from = points[i], to = points[j];
      const long = Math.hypot(...m.atoms[i].p.map((v, n) => v - m.atoms[j].p[n])) || 1;
      const ki = Math.min(0.45, (RADIUS[m.atoms[i].el] * 0.86) / long), kj = Math.min(0.45, (RADIUS[m.atoms[j].el] * 0.86) / long);
      const p = { x: mix(from.x, to.x, ki), y: mix(from.y, to.y, ki), z: mix(from.z, to.z, ki) };
      const q = { x: mix(to.x, from.x, kj), y: mix(to.y, from.y, kj), z: mix(to.z, from.z, kj) };
      const length = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = -(q.y - p.y) / length, ny = (q.x - p.x) / length;
      parts.push({ z: (p.z + q.z) / 2 - 0.01, paint: () => {
        ctx.globalAlpha = alpha * a;
        const second = order - 1; // 0 single, 1 double
        const lines = second > 0.02 ? [[1, 1], [-1, second]] : [[0, 1]];
        for (const [side, strength] of lines) {
          const gap = side * 0.13 * second * size;
          const wide = mix(0.17, 0.12, second) * size;
          ctx.globalAlpha = alpha * a * strength;
          for (const [colour, width, shift] of [['#59636a', wide, 0], ['#e3e8ea', wide * 0.5, -wide * 0.14]] as const) {
            ctx.strokeStyle = colour; ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(p.x + nx * gap, p.y + ny * gap + shift); ctx.lineTo(q.x + nx * gap, q.y + ny * gap + shift);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = alpha;
      } });
    }
    ctx.globalAlpha = alpha;
    parts.sort((a, b) => a.z - b.z).forEach((part) => part.paint());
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
    const alive = clamp((zoom / zoom1 - 1.5) / 3);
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
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#1d2f63'; ctx.lineWidth = Math.max(1, 0.32 * zoom); ctx.stroke();
    }

    // Liquid, with a moving surface. Everything inside is cut to its shape.
    const rl = ((TUBE.liquidRight - TUBE.liquidLeft) / 2) * zoom;
    ctx.beginPath();
    for (let n = 0; n <= 24; n++) {
      const x = mix(TUBE.liquidLeft, TUBE.liquidRight, n / 24);
      ctx.lineTo(X(x), Y(TUBE.liquidTop + Math.sin(n / 3.6 + t * 3) * 1.8));
    }
    ctx.lineTo(X(TUBE.liquidRight), Y(TUBE.liquidBottom) - rl);
    ctx.arc(X(TUBE.liquidRight) - rl, Y(TUBE.liquidBottom) - rl, rl, 0, Math.PI);
    ctx.closePath();
    const green = ctx.createLinearGradient(X(TUBE.liquidLeft), 0, X(TUBE.liquidRight), 0);
    green.addColorStop(0, '#4f8f34'); green.addColorStop(0.18, '#69a636'); green.addColorStop(0.34, '#74ae38'); green.addColorStop(0.52, '#52933a'); green.addColorStop(0.75, '#2c6c40'); green.addColorStop(1, '#154b40');
    ctx.fillStyle = green;
    ctx.fill();
    ctx.clip();
    // Light behind the reaction, darker towards the edges
    const reach = Math.max(W, H) * 0.62 * (zoom / zoom0);
    const light = ctx.createRadialGradient(X(START.x), Y(START.y), 0, X(START.x), Y(START.y), reach);
    light.addColorStop(0, 'rgba(206,240,130,0.5)'); light.addColorStop(0.5, 'rgba(120,180,70,0.1)'); light.addColorStop(1, 'rgba(6,40,34,0.5)');
    ctx.fillStyle = light;
    ctx.globalAlpha = alive * (1 - pull);
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = alive;

    const f = zoom / zoom0;
    const cx = X(START.x), cy = Y(START.y);
    const crowd = () => {
      for (const m of drifting) {
        const x = cx + (m.x + m.dx * t) * f, y = cy + (m.y + m.dy * t) * f;
        const size = angstrom * mix(0.26, 0.9, m.depth) * f;
        const reach = size * 3.5;
        if (size < 0.25 || x < -reach || x > W + reach || y < -reach || y > H + reach) continue;
        draw(m.shape, x, y, size, [m.angle[0] + m.spin[0] * t, m.angle[1] + m.spin[1] * t, m.angle[2] + m.spin[2] * t], alive * mix(0.3, 1, m.depth));
      }
    };
    for (const b of bubbles) {
      const x = cx + b.x * f, y = cy + (b.y - b.up * t) * f, r = b.r * f;
      if (r < 0.3 || y < -r || y > H + r) continue;
      ctx.globalAlpha = alive * 0.4;
      ctx.strokeStyle = '#eaffd0'; ctx.lineWidth = Math.max(0.5, r * 0.09);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * 0.68, 3.5, 4.5); ctx.stroke();
    }
    crowd();
    // Once formed, formic acid moves to the middle and turns
    const formed = span(t, 1.9, 2.8);
    draw(reaction(t), cx - formed * 0.5 * angstrom * f, cy - mix(0.95, 0.1, formed) * angstrom * f, angstrom * mix(1, 1.45, formed) * f,
      [-0.25, -0.55 + t * 0.35, mix(0, 0.15, formed)], alive);
    ctx.restore();
  };

  let t = 0, last = 0, landed = false, started = false;
  let raf = requestAnimationFrame(function tick(now) {
    // A slow or hidden tab pauses the film instead of skipping it
    if (last) t += Math.min(0.05, (now - last) / 1000);
    last = now;
    // Wait inside the tube until the logo picture has arrived
    if (t > PULL && !logo.naturalWidth) { if (logo.complete) return on.end(); t = PULL; }
    frame(Math.min(t, END));
    if (!started) { started = true; on.firstFrame(); }
    if (!landed && t > GLIDE + 0.55) { landed = true; on.landing(); }
    if (t >= END) return on.end();
    raf = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(raf);
}
