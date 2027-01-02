// Draws lit balls and sticks with WebGL 2 on its own hidden canvas. Used by the home page intro (logoScene.ts).
// Positions are in CSS pixels: x right, y down, z towards the viewer.

export type Ball = { x: number; y: number; z: number; r: number; colour: number[]; haze: number };
export type Stick = { a: number[]; b: number[]; r: number; colour: number[]; haze: number };

const SHADE = `#version 300 es
precision highp float;
in vec3 vNormal; in vec3 vColour; in float vHaze; in float vAcross; in float vEnd;
uniform vec3 uHazeLeft, uHazeRight;
out vec4 outColour;
void main() {
  vec3 n = normalize(vNormal);
  vec3 key = normalize(vec3(-0.5, -0.72, 0.62));
  float d = max(0.0, (dot(n, key) + 0.18) / 1.18);
  vec3 sky = mix(vec3(0.05, 0.11, 0.05), vec3(0.62, 0.78, 0.55), 0.5 - 0.5 * n.y);
  vec3 h = normalize(key + vec3(0.0, 0.0, 1.0));
  float nh = max(0.0, dot(n, h));
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.2);
  vec3 albedo = pow(vColour, vec3(2.2));
  vec3 c = albedo * (sky * 0.62 + vec3(1.0, 0.97, 0.9) * d * d * 1.5) * vEnd;
  c += vec3(1.0) * (pow(nh, 130.0) * 0.95 + pow(nh, 18.0) * 0.07) * vEnd;
  c += vec3(0.55, 0.9, 0.4) * rim * 0.34 * (0.45 + 0.55 * max(0.0, -n.y + 0.35));
  c = pow(c / (1.0 + c * 0.22), vec3(1.0 / 2.2));
  outColour = vec4(mix(c, mix(uHazeLeft, uHazeRight, vAcross), vHaze), 1.0);
}`;
const COMMON = `uniform vec2 uSize; out vec3 vNormal; out vec3 vColour; out float vHaze; out float vAcross; out float vEnd;
vec4 place(vec3 p) { vAcross = clamp(p.x / uSize.x, 0.0, 1.0); return vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, -p.z / 6000.0, 1.0); }`;
const BALL = `#version 300 es
in vec3 aShape; in vec4 iBall; in vec4 iLook;
${COMMON}
void main() { vNormal = aShape; vColour = iLook.rgb; vHaze = iLook.a; vEnd = 1.0; gl_Position = place(iBall.xyz + aShape * iBall.w); }`;
const STICK = `#version 300 es
in vec3 aShape; in vec3 iA; in vec4 iB; in vec4 iLook;
${COMMON}
void main() {
  vec3 along = normalize(iB.xyz - iA), side = normalize(cross(along, abs(along.z) < 0.9 ? vec3(0, 0, 1) : vec3(0, 1, 0))), up = cross(side, along);
  vNormal = side * aShape.x + up * aShape.y; vColour = iLook.rgb; vHaze = iLook.a;
  vEnd = mix(0.45, 1.0, smoothstep(0.0, 0.5, 0.5 - abs(aShape.z - 0.5))); // soft shade where it meets the atoms
  gl_Position = place(mix(iA, iB.xyz, aShape.z) + vNormal * iB.w);
}`;

export function createMoleculeRenderer(width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = (vertex: string) => {
    const p = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, SHADE]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };

  // A grid of points bent into a sphere or a tube
  const mesh = (columns: number, rows: number, point: (u: number, v: number) => number[]) => {
    const points: number[] = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++)
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) points.push(...point((i + a) / columns, (j + b) / rows));
    return new Float32Array(points);
  };
  const TURN = Math.PI * 2;
  const shapes = {
    ball: mesh(30, 18, (u, v) => [Math.cos(u * TURN) * Math.sin(v * Math.PI), Math.cos(v * Math.PI), Math.sin(u * TURN) * Math.sin(v * Math.PI)]),
    stick: mesh(18, 4, (u, v) => [Math.cos(u * TURN), Math.sin(u * TURN), v]),
  };

  const batch = (vertex: string, shape: Float32Array, parts: [string, number][]) => {
    const p = program(vertex);
    if (!p) return null;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, shape, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(p, 'aShape');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const stride = parts.reduce((sum, [, size]) => sum + size, 0);
    let offset = 0;
    for (const [name, size] of parts) {
      const place = gl.getAttribLocation(p, name);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(place, 1);
      offset += size;
    }
    const at2 = (name: string) => gl.getUniformLocation(p, name);
    const uniforms = { size: at2('uSize'), left: at2('uHazeLeft'), right: at2('uHazeRight') };
    return (data: number[], haze: number[][]) => {
      if (!data.length) return;
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      gl.uniform2f(uniforms.size, width, height);
      gl.uniform3fv(uniforms.left, haze[0]);
      gl.uniform3fv(uniforms.right, haze[1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, shape.length / 3, data.length / stride);
    };
  };
  const drawBalls = batch(BALL, shapes.ball, [['iBall', 4], ['iLook', 4]]);
  const drawSticks = batch(STICK, shapes.stick, [['iA', 3], ['iB', 4], ['iLook', 4]]);
  if (!drawBalls || !drawSticks) return null;
  gl.enable(gl.DEPTH_TEST);

  return {
    canvas,
    /** Draws at 1/shrink of full size in the canvas's lower left corner and returns the size used, in canvas pixels. */
    render(balls: Ball[], sticks: Stick[], haze: number[][], shrink = 1) {
      const w = Math.max(1, Math.round(canvas.width / shrink)), h = Math.max(1, Math.round(canvas.height / shrink));
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawSticks(sticks.flatMap((s) => [...s.a, ...s.b, s.r, ...s.colour, s.haze]), haze);
      drawBalls(balls.flatMap((b) => [b.x, b.y, b.z, b.r, ...b.colour, b.haze]), haze);
      return { w, h };
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
