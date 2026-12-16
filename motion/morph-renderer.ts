// A full-screen triangle. The DOM images remain the source of truth between transitions.
const vertex = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = vec2(0.5 + position.x * 0.5, 0.5 - position.y * 0.5);
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragment = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D source, target, grain;
  uniform vec2 sourceCrop, targetCrop;
  uniform float progress, direction, aspect;

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return texture2D(grain, (cell + f + 0.5) / 128.0).r - 0.5;
  }

  // Mirror at the photo boundaries so displaced pixels never stretch into bars.
  vec2 sampleAt(vec2 crop, float dy) {
    vec2 pos = (uv - 0.5 + vec2(0.0, dy)) * crop + 0.5;
    return 1.0 - abs(mod(pos, 2.0) - 1.0);
  }

  void main() {
    // A slow initial drift, a fast exchange, then a soft landing.
    float x = 2.0 * min(progress, 1.0 - progress);
    float ramp = 0.5 * x * x * x * x * x;
    float t = progress < 0.5 ? ramp : 1.0 - ramp;

    // The incoming image determines where the old one breaks apart.
    vec3 guide = texture2D(target, (uv - 0.5) * targetCrop + 0.5).rgb;
    float light = length(guide) * 0.57735;
    vec2 p = uv * vec2(aspect, 1.0) * 3.1;
    p.y += direction * (0.42 * progress + 0.25 * t);
    // Rotate successive noise layers to avoid a visible square grid.
    mat2 octave = mat2(1.72, 1.29, -1.29, 1.72);
    float billow = 0.20 * noise(p);
    p = octave * p;
    billow += 0.116 * noise(p);
    p = octave * p;
    billow += 0.070 * noise(p) + 0.042 * noise(octave * p);
    float wisps = 0.028 * noise(p * 5.0) + 0.016 * noise(p * 12.0);
    float depth = clamp(light + billow + wisps, 0.0, 0.8);
    float phase = 0.165 + 0.835 * depth;
    float reveal = smoothstep(phase - 0.15, phase + 0.15, t);

    // Each region moves vertically at its own rate. Prev reverses the flow.
    float flow = direction * (0.085 + 0.69 * depth);
    vec2 a = sampleAt(sourceCrop, -flow * t);
    vec2 b = sampleAt(targetCrop, flow * (1.0 - t) * 0.25);
    gl_FragColor = mix(texture2D(source, a), texture2D(target, b), reveal);
  }
`;

export function createMorphRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: false, antialias: false, depth: false, stencil: false,
    powerPreference: "low-power", preserveDrawingBuffer: false
  });
  if (!gl) return null;

  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const grain = gl.createTexture();
  if (!program || !buffer || !grain) return null;

  const textures: WebGLTexture[] = [];
  function releasePhotos() {
    for (const texture of textures) gl!.deleteTexture(texture);
    textures.length = 0;
  }
  function dispose() {
    releasePhotos();
    gl!.deleteTexture(grain);
    gl!.deleteBuffer(buffer);
    gl!.useProgram(null);
    gl!.deleteProgram(program);
  }

  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { dispose(); return null; }
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const progress = uniform("progress");
  const aspect = uniform("aspect");
  const direction = uniform("direction");
  const crop = [uniform("sourceCrop"), uniform("targetCrop")];
  ["source", "target", "grain"].forEach((name, i) => gl.uniform1i(uniform(name), i));
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, grain);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const random = crypto.getRandomValues(new Uint8Array(128 * 128));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 128, 128, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, random);

  return {
    prepare(current: HTMLImageElement, next: HTMLImageElement, step: number) {
      if (gl.isContextLost()) return false;
      const { clientWidth: width, clientHeight: height } = canvas.parentElement!;
      if (!width || !height) return false;
      // Limit the temporary drawing surface on high-DPI phones and TVs.
      const scale = Math.min(window.devicePixelRatio, 2, Math.sqrt(1200000 / (width * height)));
      const w = Math.round(width * scale), h = Math.round(height * scale);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform1f(aspect, width / height);
      gl.uniform1f(direction, step);
      for (const [unit, image] of [current, next].entries()) {
        const texture = gl.createTexture();
        if (!texture) return false;
        textures.push(texture);
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        // Match object-fit: cover independently for each photo.
        const ratio = width * image.naturalHeight / (height * image.naturalWidth);
        gl.uniform2f(crop[unit], Math.min(1, ratio), Math.min(1, 1 / ratio));
      }
      return gl.getError() === gl.NO_ERROR;
    },
    draw(value: number) {
      gl.uniform1f(progress, value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    releasePhotos,
    dispose
  };
}
