// Draws the picture inside the test tube for the home page intro (logoScene.ts), with WebGL 2 on its own canvas:
// liquid, balls and sticks with studio light and soft shadows, then focus blur, glow, film contrast and grain.
// Positions are in CSS pixels: x right, y down, z towards the viewer. Colours are 0 to 1.

export const KIND = { plain: 0, metal: 1, speck: 2, bubble: 3 };
/** haze: 0 clear, 1 lost in the liquid. Pieces with haze 0 get shadows from the `shadowing` balls. */
export type Ball = { x: number; y: number; z: number; r: number; colour: number[]; haze: number; kind: number };
export type Stick = { a: number[]; b: number[]; r: number; from: number[]; to: number[]; haze: number };
export type Shot = {
  balls: Ball[]; sticks: Stick[]; shadowing: Ball[];
  centre: [number, number]; // where the middle of the scene is on screen
  scale: number;            // 1 inside the tube, smaller as the camera pulls back
  time: number;
  light: number;            // 0 dark, 1 beams fully open
  daylight: number;         // 0 emerald, 1 the logo's own greens
  bend: number;             // 0 flat, 1 seen through round glass
  tube: [number, number];   // left and right edge of the liquid on screen
  focus: number; aperture: number; // sharp distance (z) and how fast blur grows away from it
  glow: [number, number, number, number]; // x, y, size, strength
};

const MAX_SHADOWS = 24;

// Colours of the liquid, in linear light: deepest shade, mist in the middle, glow in the upper left corner, light beams,
// and the light from behind that draws the edges of the molecules
export const LIQUID_COLOURS = { DEEP: [0.0022, 0.006, 0.0165], MIST: [0.005, 0.017, 0.045], CORNER: [0.03, 0.085, 0.17], BEAM: [0.03, 0.085, 0.18], RIM: [0.2, 0.46, 0.95] };

// The liquid. p is measured from the middle of the scene in screen heights, y down. Linear light.
const LIQUID = `
uniform vec2 uCentre; uniform float uUnit, uTime, uLight, uDaylight; uniform vec2 uTube;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float wave(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float hash2(vec2 p) { vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cloud(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y); }
float beams(vec2 p) {
  vec2 v = p - vec2(-0.95, -1.05);
  float d = length(v), a = atan(v.y, v.x);
  float rays = smoothstep(0.35, 1.0, wave(a * 11.0 + uTime * 0.16)) * 0.75 + smoothstep(0.4, 1.0, wave(a * 27.0 - uTime * 0.22 + 40.0)) * 0.35;
  return rays * exp(-d * 1.05) * smoothstep(0.1, 0.7, d) * uLight;
}
vec3 liquid(vec2 at) {
  vec2 p = (at - uCentre) / uUnit;
  float mist = cloud(p * 2.3 + vec2(uTime * 0.05, -uTime * 0.04)) * 0.6 + cloud(p * 5.1 - vec2(uTime * 0.07, 0.0)) * 0.4;
  float d = length(p - vec2(-0.95, -1.05));
  vec3 c = DEEP;
  c += MIST * exp(-dot(p, p) * 2.1) * (0.55 + 0.9 * mist) * (0.35 + 0.65 * uLight);
  c += CORNER * exp(-d * 2.0) * (0.5 + mist) * uLight;
  c += BEAM * beams(p) * (0.55 + 0.9 * mist);
  float u = clamp((at.x - uTube.x) / (uTube.y - uTube.x), 0.0, 1.0);
  vec3 day = mix(mix(vec3(0.10, 0.27, 0.035), vec3(0.20, 0.46, 0.045), smoothstep(0.0, 0.3, u)), vec3(0.012, 0.095, 0.05), smoothstep(0.3, 1.0, u));
  return mix(c, day, uDaylight);
}`;

const SCENE_OUT = `
uniform vec2 uFocus; out vec4 outColour;
float blurAt(float z) { return clamp((z - uFocus.x) * uFocus.y, -1.0, 1.0) * 0.5 + 0.5; }`;

const SHADE = `#version 300 es
precision highp float;
in vec3 vNormal, vColour, vColour2, vPlace; in float vHaze, vEnd, vKind; in vec4 vSelf;
uniform vec4 uShadowing[${MAX_SHADOWS}]; uniform int uShadows; uniform vec4 uGlow;
${LIQUID}${SCENE_OUT}
const vec3 KEY = vec3(-0.462, -0.666, 0.586);
// What a shiny surface reflects: a soft window at the upper left, a cool strip behind on the right, dim green elsewhere
vec3 studio(vec3 r) {
  vec3 side = normalize(cross(KEY, vec3(0.0, 1.0, 0.0))), up = cross(side, KEY);
  float f = max(dot(r, KEY), 0.001);
  vec2 w = vec2(dot(r, side), dot(r, up)) / f;
  float window = step(0.01, dot(r, KEY)) * smoothstep(0.50, 0.36, abs(w.x)) * smoothstep(0.38, 0.26, abs(w.y));
  float strip = smoothstep(0.55, 0.9, dot(r, normalize(vec3(0.86, 0.1, -0.35))));
  vec3 room = mix(RIM * 0.04, RIM * 0.26, smoothstep(0.6, -0.8, r.y));
  return room + vec3(3.0, 2.85, 2.5) * window + RIM * 1.6 * strip;
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 albedo = pow(max(vEnd < 0.5 ? vColour : vColour2, 0.0), vec3(2.2)), c;
  float facing = clamp(n.z, 0.0, 1.0), edge = pow(1.0 - facing, 4.0);
  if (vKind > 2.5) { // bubble: the liquid seen upside down through it, a bright edge and a highlight
    vec2 through = vSelf.xy - n.xy * vSelf.w * 5.0;
    c = liquid(through) * 1.15 + mix(RIM, vec3(0.5), 0.3) * pow(1.0 - facing, 2.6) * (0.35 + 0.65 * uLight) + studio(reflect(vec3(0, 0, -1), n)) * (0.03 + 0.25 * edge);
    c += mix(RIM, vec3(1.0), 0.4) * smoothstep(0.75, 1.0, dot(n, -KEY * vec3(1, 1, -1))) * 0.35;
  } else if (vKind > 1.5) {
    c = albedo * (0.4 + 2.2 * uLight);
  } else {
    float shadow = 1.0, open = 1.0;
    if (vHaze <= 0.001) for (int i = 0; i < uShadows; i++) {
      vec4 s = uShadowing[i];
      vec3 o = vPlace - s.xyz;
      float dd = dot(o, o);
      if (distance(s.xyz, vSelf.xyz) < 0.5) continue; // not by itself
      float b = dot(o, KEY), h = b * b - dd + s.w * s.w;
      if (b < 0.0) shadow = min(shadow, smoothstep(-0.25, 1.0, h * 3.0 / (b * s.w)));
      open *= 1.0 - clamp(dot(n, -o) / sqrt(dd), 0.0, 1.0) * min(1.0, s.w * s.w / dd) * 0.95;
    }
    float d = max(0.0, (dot(n, KEY) + 0.12) / 1.12) * mix(0.08, 1.0, shadow);
    vec3 fill = mix(RIM * 0.08, mix(RIM * 0.38, vec3(0.17), 0.4), 0.5 - 0.5 * n.y) * open;
    float lamp = 0.3 + 0.7 * uLight;
    vec3 shine = studio(reflect(vec3(0.0, 0.0, -1.0), n)) * mix(0.35, 1.0, shadow) * mix(0.3, 1.0, open);
    if (vKind > 0.5) c = albedo * (shine * 1.1 + d * 0.3 * lamp + fill * 0.8) + shine * edge * 0.4;
    else c = albedo * (vec3(1.0, 0.93, 0.82) * d * 1.55 * lamp + fill * 1.3) + shine * (0.04 + 0.4 * edge) * lamp;
    // Green light from behind draws a bright line along the edge
    c += RIM * pow(1.0 - facing, 3.0) * smoothstep(-0.5, 0.8, n.x * 0.8 + n.y * 0.25) * (0.25 + 0.75 * open) * lamp;
    vec3 g = vec3(uGlow.xy, vPlace.z * 0.5) - vPlace;
    c += albedo * vec3(1.0, 0.82, 0.42) * uGlow.w * 1.1 * exp(-dot(g.xy, g.xy) / (uGlow.z * uGlow.z * 1.6)) * open;
  }
  c = mix(c, liquid(vPlace.xy), vHaze);
  if (!(c.r + c.g + c.b < 60.0)) c = vec3(0.0); // one broken pixel would spread over the whole blur
  outColour = vec4(max(c, 0.0), blurAt(vPlace.z));
}`;

const PLACE = `uniform vec2 uSize; out vec3 vNormal, vColour, vColour2, vPlace; out float vHaze, vEnd, vKind; out vec4 vSelf;
vec4 place(vec3 p) { vPlace = p; return vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, -p.z / 9000.0, 1.0); }`;
const BALL = `#version 300 es
in vec3 aShape; in vec4 iBall; in vec4 iLook; in float iKind;
${PLACE}
void main() { vNormal = aShape; vColour = vColour2 = iLook.rgb; vHaze = iLook.a; vEnd = 1.0; vKind = iKind; vSelf = iBall; gl_Position = place(iBall.xyz + aShape * iBall.w); }`;
const STICK = `#version 300 es
in vec3 aShape; in vec3 iA; in vec4 iB; in vec4 iFrom; in vec3 iTo;
${PLACE}
void main() {
  vec3 along = normalize(iB.xyz - iA), side = normalize(cross(along, abs(along.z) < 0.9 ? vec3(0, 0, 1) : vec3(0, 1, 0))), up = cross(side, along);
  vNormal = side * aShape.x + up * aShape.y; vHaze = iFrom.a; vKind = 0.0; vSelf = vec4(-1e5);
  vColour = iFrom.rgb; vColour2 = iTo; vEnd = aShape.z;
  gl_Position = place(mix(iA, iB.xyz, aShape.z) + vNormal * iB.w);
}`;

const FULL = `#version 300 es
in vec2 aCorner; out vec2 vUv;
void main() { vUv = aCorner * 0.5 + 0.5; gl_Position = vec4(aCorner, 0.999, 1.0); }`;
const BACKDROP = `#version 300 es
precision highp float;
in vec2 vUv; uniform vec2 uSize;
${LIQUID}${SCENE_OUT}
void main() { outColour = vec4(liquid(vec2(vUv.x, 1.0 - vUv.y) * uSize), 0.0); }`;
// Focus blur: gathers neighbours along a spiral. Alpha holds each pixel's blur, 0 far, 0.5 sharp, 1 near.
const BLUR = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uPicture; uniform vec2 uPixel; uniform float uRadius, uStep; out vec4 outColour;
void main() {
  vec4 middle = texture(uPicture, vUv);
  // On the outline of a near thing, near and far mix to "in focus" and would leave a sharp dashed line: use the nearest value around
  float nearest = middle.a;
  for (int i = 0; i < 8; i++) { float w = float(i) * 0.7854; nearest = max(nearest, texture(uPicture, vUv + vec2(cos(w), sin(w)) * uPixel * 1.5).a); }
  float own = (nearest > 0.53 ? nearest : middle.a) * 2.0 - 1.0, ownSize = abs(own) * uRadius;
  vec3 sum = middle.rgb; float count = 1.0, soft = 0.0, radius = uStep;
  for (float a = 0.0; radius < uRadius; a += 2.39996323) {
    vec4 s = texture(uPicture, vUv + vec2(cos(a), sin(a)) * uPixel * radius);
    float other = s.a * 2.0 - 1.0, size = abs(other) * uRadius;
    if (other < own) size = clamp(size, 0.0, ownSize * 2.0);
    float m = smoothstep(radius - 0.75, radius + 0.75, size);
    sum += mix(sum / count, min(s.rgb, 2.5), m);
    if (other > 0.06) soft += m;
    count += 1.0;
    radius += uStep / radius;
  }
  outColour = vec4(sum / count, clamp(max(smoothstep(0.6, 2.0, ownSize), soft / count * 2.5), 0.0, 1.0));
}`;
const BRIGHT = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uPicture; uniform vec2 uPixel; out vec4 outColour;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) c += min(texture(uPicture, vUv + (vec2(i & 1, i >> 1) - 0.5) * uPixel).rgb, vec3(6.0)) * 0.25;
  float l = max(c.r, max(c.g, c.b));
  outColour = vec4(c * smoothstep(0.55, 1.6, l), 1.0);
}`;
const SPREAD = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uPicture; uniform vec2 uPixel; out vec4 outColour;
void main() {
  vec3 c = texture(uPicture, vUv).rgb * 0.16;
  for (int i = 1; i < 7; i++) { float w = exp(-float(i * i) / 14.0) * 0.14; c += (texture(uPicture, vUv + uPixel * float(i) * 1.5).rgb + texture(uPicture, vUv - uPixel * float(i) * 1.5).rgb) * w; }
  outColour = vec4(c, 1.0);
}`;
const FINISH = `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D uPicture, uBlurred, uBright; uniform vec2 uSize; uniform vec3 uOn; uniform vec4 uGlow; uniform float uBend;
${LIQUID}
out vec4 outColour;
void main() {
  vec2 at = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 uv = vUv;
  float halfTube = (uTube.y - uTube.x) * 0.5, u = clamp((at.x - uTube.x) / halfTube - 1.0, -1.0, 1.0);
  uv.x = (uTube.x + (1.0 + u * mix(1.0, 0.84 + 0.16 * u * u * u * u, uBend)) * halfTube) / uSize.x; // round glass bends the picture at its walls
  vec3 c = texture(uPicture, uv).rgb;
  if (uOn.x > 0.5) { vec2 o = 1.0 / vec2(textureSize(uBlurred, 0)); // four reads, so the spiral leaves no dots
    vec4 b = (texture(uBlurred, uv + o * vec2(0.9, 0.4)) + texture(uBlurred, uv + o * vec2(-0.4, 0.9)) + texture(uBlurred, uv - o * vec2(0.9, 0.4)) + texture(uBlurred, uv + o * vec2(0.4, -0.9))) * 0.25; c = mix(c, b.rgb, b.a); }
  vec2 p = (at - uCentre) / uUnit;
  c += BEAM * beams(p) * 0.15 * (1.0 - uDaylight); // light in front of things too
  if (uOn.y > 0.5) c += texture(uBright, uv).rgb * 0.4;
  vec2 g = (at - uGlow.xy) / uGlow.z;
  c += vec3(1.0, 0.80, 0.40) * uGlow.w * (0.07 * exp(-dot(g, g) * 1.4) + 0.16 * exp(-dot(g, g) * 9.0));
  c *= mix(1.0 - 0.55 * smoothstep(0.35, 1.25, length(p * vec2(0.8, 1.0))), 1.0, uDaylight);
  c *= 1.25;
  c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); // film curve
  c = pow(c, vec3(1.0 / 2.2));
  float grain = hash2(gl_FragCoord.xy + floor(uTime * 24.0) * vec2(37.0, 17.0)) - 0.5;
  outColour = vec4(c + grain * (uOn.z > 0.5 ? 0.028 : 0.008), 1.0);
}`;

export function createMoleculeRenderer(width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, failIfMajorPerformanceCaveat: true }); // no graphics card: no film
  if (!gl) return null;
  const deep = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_halfTubefloat');
  const FORMAT = deep ? gl.RGBA16F : gl.RGBA8;

  const colours = Object.entries(LIQUID_COLOURS).map(([name, rgb]) => `#define ${name} vec3(${rgb.map((n) => n.toFixed(5))})\n`).join('');
  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source.replace('es\n', `es\n${colours}`)); gl.compileShader(shader); gl.attachShader(p, shader);
      if (process.env.NODE_ENV !== 'production' && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const places = new Map<string, WebGLUniformLocation | null>();
    return { p, at: (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(p, name)); return places.get(name)!; } };
  };
  type Program = NonNullable<ReturnType<typeof program>>;

  // A grid of points bent into a sphere or a tube
  const mesh = (columns: number, rows: number, point: (u: number, v: number) => number[]) => {
    const points: number[] = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++)
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) points.push(...point((i + a) / columns, (j + b) / rows));
    return new Float32Array(points);
  };
  const TURN = Math.PI * 2;
  const shapes = {
    ball: mesh(36, 20, (u, v) => [Math.cos(u * TURN) * Math.sin(v * Math.PI), Math.cos(v * Math.PI), Math.sin(u * TURN) * Math.sin(v * Math.PI)]),
    stick: mesh(18, 2, (u, v) => [Math.cos(u * TURN), Math.sin(u * TURN), v]),
  };
  const batch = (vertex: string, shape: Float32Array, parts: [string, number][]) => {
    const made = program(vertex, SHADE);
    if (!made) return null;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, shape, gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(made.p, 'aShape');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 3, gl.FLOAT, false, 0, 0);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const stride = parts.reduce((sum, [, size]) => sum + size, 0);
    let offset = 0;
    for (const [name, size] of parts) {
      const place = gl.getAttribLocation(made.p, name);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(place, 1);
      offset += size;
    }
    return { ...made, draw(data: number[]) {
      if (!data.length) return;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, shape.length / 3, data.length / stride);
    } };
  };
  const balls = batch(BALL, shapes.ball, [['iBall', 4], ['iLook', 4], ['iKind', 1]]);
  const sticks = batch(STICK, shapes.stick, [['iA', 3], ['iB', 4], ['iFrom', 4], ['iTo', 3]]);
  const [backdrop, blur, bright, spread, finish] = [BACKDROP, BLUR, BRIGHT, SPREAD, FINISH].map((f) => program(FULL, f));
  if (!balls || !sticks || !backdrop || !blur || !bright || !spread || !finish) return null;

  const full = gl.createVertexArray();
  gl.bindVertexArray(full);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  for (const made of [backdrop, blur, bright, spread, finish]) gl.bindAttribLocation(made.p, 0, 'aCorner');
  for (const made of [backdrop, blur, bright, spread, finish]) gl.linkProgram(made.p);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const W = canvas.width, H = canvas.height;
  const picture = (w: number, h: number) => {
    const texture = gl.createTexture(), frame = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, FORMAT, w, h);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, frame, w, h };
  };
  const stage = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, stage);
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  for (const [format, point] of [[FORMAT, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
    const store = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, store);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, store);
  }
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
  const half = (n: number, by: number) => Math.max(1, Math.round(n / by));
  const sharp = picture(W, H), blurred = picture(half(W, 2), half(H, 2)), glowA = picture(half(W, 5), half(H, 5)), glowB = picture(half(W, 5), half(H, 5));

  const prepare = (made: Program, shot: Shot) => {
    gl.useProgram(made.p);
    gl.uniform2f(made.at('uSize'), width, height);
    gl.uniform2f(made.at('uCentre'), ...shot.centre);
    gl.uniform1f(made.at('uUnit'), height * shot.scale);
    gl.uniform1f(made.at('uTime'), shot.time);
    gl.uniform1f(made.at('uLight'), shot.light);
    gl.uniform1f(made.at('uDaylight'), shot.daylight);
    gl.uniform1f(made.at('uBend'), shot.bend);
    gl.uniform2f(made.at('uTube'), ...shot.tube);
    gl.uniform2f(made.at('uFocus'), shot.focus, shot.aperture);
    gl.uniform4f(made.at('uGlow'), ...shot.glow);
  };
  // Runs one full-screen step from some pictures into another (or onto the canvas)
  const step = (made: Program, from: { texture: WebGLTexture; w: number; h: number }[], to: { frame: WebGLFramebuffer; w: number; h: number } | null, pixel?: [number, number]) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.frame : null);
    gl.viewport(0, 0, to ? to.w : W, to ? to.h : H);
    from.forEach((source, n) => {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.bindTexture(gl.TEXTURE_2D, source.texture);
      gl.uniform1i(made.at(['uPicture', 'uBlurred', 'uBright'][n]), n);
    });
    if (pixel) gl.uniform2f(made.at('uPixel'), ...pixel);
    gl.bindVertexArray(full);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    canvas,
    /** quality: 2 everything, 1 less blur and no grain, 0 no blur or glow */
    render(shot: Shot, quality = 2) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, stage);
      gl.viewport(0, 0, W, H);
      gl.disable(gl.DEPTH_TEST);
      prepare(backdrop, shot);
      gl.bindVertexArray(full);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const shadowing = new Float32Array(shot.shadowing.slice(0, MAX_SHADOWS).flatMap((b) => [b.x, b.y, b.z, b.r]));
      for (const made of [sticks, balls]) {
        prepare(made, shot);
        if (shadowing.length) gl.uniform4fv(made.at('uShadowing[0]'), shadowing);
        gl.uniform1i(made.at('uShadows'), shadowing.length / 4);
      }
      gl.useProgram(sticks.p);
      sticks.draw(shot.sticks.flatMap((s) => [...s.a, ...s.b, s.r, ...s.from, s.haze, ...s.to]));
      gl.useProgram(balls.p);
      balls.draw(shot.balls.flatMap((b) => [b.x, b.y, b.z, b.r, ...b.colour, b.haze, b.kind]));
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, stage);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sharp.frame);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

      const radius = (Math.min(W, H * 1.4) / 2) * 0.024 * shot.scale; // largest blur, in half-size pixels
      const soften = quality > 0 && radius > 1;
      if (soften) {
        gl.useProgram(blur.p);
        gl.uniform1f(blur.at('uRadius'), radius);
        gl.uniform1f(blur.at('uStep'), quality > 1 ? 0.8 : 1.8);
        step(blur, [sharp], blurred, [1 / blurred.w, 1 / blurred.h]);
      }
      if (quality > 0) {
        gl.useProgram(bright.p); step(bright, [soften ? blurred : sharp], glowA, [1 / glowA.w, 1 / glowA.h]);
        gl.useProgram(spread.p); step(spread, [glowA], glowB, [1 / glowA.w, 0]); step(spread, [glowB], glowA, [0, 1 / glowA.h]);
      }
      prepare(finish, shot);
      gl.uniform3f(finish.at('uOn'), soften ? 1 : 0, quality > 0 ? 1 : 0, quality > 1 ? 1 : 0);
      step(finish, [sharp, blurred, glowA], null);
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
