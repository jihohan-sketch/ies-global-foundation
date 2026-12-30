/*
 * SILK — the banner the dove carries in the opening.
 *
 * A small cloth simulation drawn with WebGL, no library. The cloth is a grid
 * of points moved by Verlet integration: light gravity, a breeze, and threads
 * that can go slack but not stretch. On top of that each point is drawn softly
 * towards a guide shape, a banner trailing along the dove's path. The guide is
 * what keeps the lettering readable; the physics is what makes it cloth.
 *
 * Units are CSS pixels, y down, z towards the viewer.
 */

const COLS = 64
const ROWS = 20
const COUNT = COLS * ROWS
/** Viewing distance for the slight perspective on folds. */
const DEPTH = 1400

export interface SilkPose {
  /** Seconds since the opening began. */
  time: number
  /** Where the leading top corner is held. */
  grip: { x: number; y: number }
  /** Where the grip was `lag` seconds ago, so the banner follows the flight. */
  gripAt: (lag: number) => { x: number; y: number }
  /** 0 gathered into pleats, 1 drawn out to full length. */
  spread: number
  /** 0 gathered in height, 1 full height. */
  open: number
  /** How closely the banner follows the flight path (1) or hangs level (0). */
  follow: number
  /** Position of the band of light across the lettering, 0–1 is on the cloth. */
  sweep: number
  opacity: number
}

const VERT = `
attribute vec3 p; attribute vec3 n; attribute vec2 uv;
uniform vec2 view; varying vec3 vn; varying vec2 vuv;
void main(){
  float k = ${DEPTH.toFixed(1)} / (${DEPTH.toFixed(1)} - p.z);
  vec2 c = view * 0.5; vec2 s = c + (p.xy - c) * k;
  gl_Position = vec4(s.x / view.x * 2.0 - 1.0, 1.0 - s.y / view.y * 2.0, -p.z / 2000.0, 1.0);
  vn = n; vuv = uv;
}`

const FRAG = `
precision mediump float;
varying vec3 vn; varying vec2 vuv;
uniform sampler2D art; uniform sampler2D foil; uniform float sweep; uniform float opacity; uniform float ink;
void main(){
  vec3 n = normalize(vn); if (n.z < 0.0) n = -n;
  vec3 light = normalize(vec3(-0.45, -0.65, 0.75));
  vec3 halfway = normalize(light + vec3(0.0, 0.0, 1.0));
  float d = clamp(dot(n, light) * 0.95 + 0.12, 0.0, 1.0);
  float foilAt = texture2D(foil, vuv).r;
  vec3 base = texture2D(art, vuv).rgb;
  // The lettering comes up as the cloth is drawn out; the hem is always there.
  float inner = smoothstep(0.015, 0.045, min(min(vuv.x, 1.0 - vuv.x) * 3.0, min(vuv.y, 1.0 - vuv.y)));
  float bare = inner * (1.0 - ink);
  base = mix(base, vec3(0.965, 0.98, 1.0), bare); foilAt *= 1.0 - bare;
  vec3 shade = base * mix(vec3(0.52, 0.63, 0.83), vec3(0.62, 0.56, 0.50), foilAt);
  shade = mix(shade, base, 0.4 * (1.0 - ink));
  vec3 col = mix(shade, base * 1.03, smoothstep(0.08, 0.92, d));
  float glint = pow(max(dot(n, halfway), 0.0), 34.0);
  float edge = pow(1.0 - n.z, 2.0);
  col += glint * mix(vec3(0.07, 0.08, 0.09), vec3(0.34, 0.27, 0.14), foilAt);
  col += edge * vec3(0.05, 0.08, 0.14);
  float b = (vuv.x + vuv.y * 0.18 - sweep) * 6.5;
  col += exp(-b * b) * mix(vec3(0.04, 0.04, 0.05), vec3(0.34, 0.30, 0.20), foilAt);
  gl_FragColor = vec4(col, 1.0) * opacity;
}`

/** Draws letters one by one, because canvas letter-spacing is not universal. */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  for (const ch of text) {
    ctx.fillText(ch, x, y)
    x += ctx.measureText(ch).width + gap
  }
  return x
}
const spacedWidth = (ctx: CanvasRenderingContext2D, text: string, gap: number) =>
  [...text].reduce((w, ch) => w + ctx.measureText(ch).width + gap, -gap)

const FONT = () => getComputedStyle(document.documentElement).getPropertyValue('--sans') || 'sans-serif'

/** Paints the banner twice: its colours, and a mask of what catches the light. */
function paint(aspect: number): [HTMLCanvasElement, HTMLCanvasElement] {
  const font = FONT()
  const make = (mask: boolean) => {
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = 1024
    const ctx = c.getContext('2d')!
    const w = 1000
    const h = w / aspect
    ctx.scale(c.width / w, c.height / h)
    ctx.textBaseline = 'alphabetic'

    const ground = ctx.createLinearGradient(0, 0, w, h)
    ground.addColorStop(0, '#ffffff')
    ground.addColorStop(0.55, '#f3f7fe')
    ground.addColorStop(1, '#dfeafb')
    ctx.fillStyle = mask ? '#000' : ground
    ctx.fillRect(0, 0, w, h)

    const leaf = ctx.createLinearGradient(0, 0, 0, h)
    leaf.addColorStop(0.2, '#c79a3f')
    leaf.addColorStop(0.5, '#a87a25')
    leaf.addColorStop(0.8, '#cfa652')
    const bright = mask ? '#fff' : leaf
    const blue = mask ? '#000' : '#173a75'

    // A gold hem, and a hair-fine line just inside it.
    ctx.strokeStyle = bright
    ctx.lineWidth = 7
    ctx.strokeRect(2, 2, w - 4, h - 4)
    ctx.lineWidth = 1
    ctx.strokeRect(14, 14, w - 28, h - 28)

    const centred = (text: string, font: string, gap: number, y: number, fill: string | CanvasGradient) => {
      ctx.font = font
      ctx.fillStyle = fill
      spaced(ctx, text, (w - spacedWidth(ctx, text, gap)) / 2, y, gap)
    }
    const rule = (y: number, half: number) => {
      ctx.fillStyle = bright
      ctx.fillRect(w / 2 - half, y, half - 12, 1.6)
      ctx.fillRect(w / 2 + 12, y, half - 12, 1.6)
      ctx.beginPath()
      ctx.moveTo(w / 2, y - 5)
      ctx.lineTo(w / 2 + 5, y + 0.8)
      ctx.lineTo(w / 2, y + 6.6)
      ctx.lineTo(w / 2 - 5, y + 0.8)
      ctx.fill()
    }

    const places = 'Korea  ·  United States  ·  United Kingdom'
    if (aspect > 2.4) {
      // One line on a long banner, sized to leave a generous margin whichever
      // font is available.
      const y = h * 0.55
      let size = 100
      let a = 0
      let b = 0
      const measure = () => {
        ctx.font = `600 ${size}px ${font}`
        a = spacedWidth(ctx, 'IES', -1)
        ctx.font = `600 ${size}px ${font}`
        b = spacedWidth(ctx, 'Global Foundation', -1.5)
      }
      measure()
      size *= (w * 0.8) / (a + b + 30)
      measure()
      let x = (w - a - b - 30) / 2
      ctx.font = `600 ${size}px ${font}`
      ctx.fillStyle = bright
      x = spaced(ctx, 'IES', x, y, -1) + 24
      ctx.font = `600 ${size}px ${font}`
      ctx.fillStyle = blue
      spaced(ctx, 'Global Foundation', x, y, -1.5)
      rule(h * 0.69, 150)
      centred(places, `500 19px ${font}`, 0.2, h * 0.815, blue)
    } else {
      centred('IES', `600 ${h * 0.36}px ${font}`, -2, h * 0.43, bright)
      ctx.font = `600 100px ${font}`
      const size = (100 * w * 0.8) / spacedWidth(ctx, 'Global Foundation', -1.5)
      centred('Global Foundation', `600 ${size}px ${font}`, -1.5, h * 0.64, blue)
      rule(h * 0.745, 190)
      centred(places, `500 30px ${font}`, 0, h * 0.845, blue)
    }
    return c
  }
  return [make(false), make(true)]
}

export class Silk {
  private gl: WebGLRenderingContext
  private program: WebGLProgram
  private pos = new Float32Array(COUNT * 3)
  private prev = new Float32Array(COUNT * 3)
  private nor = new Float32Array(COUNT * 3)
  private buffers: { pos: WebGLBuffer; nor: WebGLBuffer }
  private textures: WebGLTexture[]
  private uniforms: Record<'view' | 'sweep' | 'opacity' | 'ink', WebGLUniformLocation | null>
  private indices: number
  private started = false
  private scale = 1
  private canvas: HTMLCanvasElement
  width = 0
  height = 0

  /** Null when WebGL is unavailable; the opening then shows plain lettering. */
  static create(canvas: HTMLCanvasElement): Silk | null {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
    return gl ? new Silk(canvas, gl) : null
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
    this.canvas = canvas
    this.gl = gl
    const program = (this.program = gl.createProgram()!)
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, source)
      gl.compileShader(s)
      gl.attachShader(program, s)
    }
    gl.linkProgram(program)
    gl.useProgram(program)
    this.uniforms = {
      view: gl.getUniformLocation(program, 'view'),
      sweep: gl.getUniformLocation(program, 'sweep'),
      opacity: gl.getUniformLocation(program, 'opacity'),
      ink: gl.getUniformLocation(program, 'ink'),
    }

    const uv = new Float32Array(COUNT * 2)
    const index: number[] = []
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        const k = i * ROWS + j
        uv[k * 2] = i / (COLS - 1)
        uv[k * 2 + 1] = j / (ROWS - 1)
        if (i < COLS - 1 && j < ROWS - 1) index.push(k, k + 1, k + ROWS, k + 1, k + ROWS + 1, k + ROWS)
      }
    this.indices = index.length
    const attribute = (name: string, size: number, data: Float32Array | null) => {
      const b = gl.createBuffer()!
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      else gl.bufferData(gl.ARRAY_BUFFER, COUNT * size * 4, gl.DYNAMIC_DRAW)
      const at = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0)
      return b
    }
    attribute('uv', 2, uv)
    this.buffers = { pos: attribute('p', 3, null), nor: attribute('n', 3, null) }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW)

    this.textures = [gl.createTexture()!, gl.createTexture()!]
    gl.uniform1i(gl.getUniformLocation(program, 'art'), 0)
    gl.uniform1i(gl.getUniformLocation(program, 'foil'), 1)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)
  }

  /** Sets the size of the stage and of the cloth, and paints the lettering. */
  resize(viewW: number, viewH: number, width: number, height: number) {
    this.width = width
    this.height = height
    this.setResolution(viewW, viewH, Math.min(window.devicePixelRatio || 1, 2) * this.scale)
    this.repaint()
  }

  private setResolution(w: number, h: number, dpr: number) {
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    this.gl.uniform2f(this.uniforms.view, w, h)
  }

  /** Halves the drawing resolution, for devices that cannot keep up. */
  economize() {
    if (this.scale < 1) return
    this.scale = 0.5
    this.setResolution(window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2) * 0.5)
  }

  /** Call again once the web font has arrived. */
  repaint() {
    const gl = this.gl
    paint(this.width / this.height).forEach((source, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, this.textures[i])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    })
  }

  /** The guide shape: where a point of the banner would like to be. */
  private guide(i: number, j: number, pose: SilkPose, out: [number, number, number]) {
    const s = 1 - i / (COLS - 1) // 0 at the dove, 1 at the free end
    const v = j / (ROWS - 1)
    const { grip, spread, open, follow, time: t } = pose
    const past = pose.gripAt(s * 0.75)
    const gathered = 1 - spread
    out[0] = grip.x - s * this.width * spread + 7 * Math.sin(v * 5 + t * 1.7) * gathered
    // Held by one corner: the top edge sags, and the hem hangs in a soft swell.
    out[1] =
      grip.y +
      (past.y - grip.y) * follow +
      v * this.height * open * (1 - 0.1 * s * spread) +
      Math.sin(Math.pow(s, 0.8) * Math.PI) * this.height * 0.1 +
      s * this.height * 0.07 * Math.sin(s * 5.2 - t * 1.9) +
      v * this.height * 0.045 * Math.sin(s * 11 - t * 2.3)
    const amp = this.width * 0.026
    out[2] =
      // Long swells travelling down the cloth, leaning a little as they go.
      amp * (0.45 + 0.8 * s) * Math.sin(s * 8.5 - t * 2.1 + v * 1.7) +
      amp * 0.5 * Math.sin(s * 17 - t * 3.1 - v * 2.6) +
      // Finer folds that fan out from the held corner and fade along the cloth.
      amp * 0.34 * (1 - s * 0.6) * Math.sin(Math.atan2(v + 0.06, s + 0.04) * 13 - t * 0.9) * Math.min(1, s * 5) +
      // Pleats of uneven depth, which draw out as the cloth is pulled open.
      this.width * 0.012 * gathered * Math.sin(s * Math.PI * 12 + Math.sin(s * 7) * 1.6 + v * 1.4)
  }

  step(dt: number, pose: SilkPose) {
    const { pos, prev } = this
    const target: [number, number, number] = [0, 0, 0]
    if (!this.started) {
      this.started = true
      for (let i = 0; i < COLS; i++)
        for (let j = 0; j < ROWS; j++) {
          this.guide(i, j, pose, target)
          const k = (i * ROWS + j) * 3
          for (let a = 0; a < 3; a++) pos[k + a] = prev[k + a] = target[a]
        }
    }

    const t = pose.time
    for (let i = 0; i < COLS; i++) {
      const s = 1 - i / (COLS - 1)
      const pull = 0.17 - 0.08 * s
      for (let j = 0; j < ROWS; j++) {
        const k = (i * ROWS + j) * 3
        this.guide(i, j, pose, target)
        const breeze = Math.sin(t * 1.3 + s * 4 + j * 0.21) * Math.cos(t * 0.7 + j * 0.13)
        const force = [-60 * s, 190 + 60 * breeze, 420 * breeze * (0.2 + s)]
        for (let a = 0; a < 3; a++) {
          const p = pos[k + a]
          const next = p + (p - prev[k + a]) * 0.9 + force[a] * dt * dt
          prev[k + a] = p
          pos[k + a] = next + (target[a] - next) * pull
        }
      }
    }

    // Threads: they resist stretching and fold freely.
    const restX = (this.width / (COLS - 1)) * 1.03
    const restY = (this.height / (ROWS - 1)) * 1.03
    const diagonal = Math.hypot(restX, restY)
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < COLS; i++)
        for (let j = 0; j < ROWS; j++) {
          const k = i * ROWS + j
          if (i < COLS - 1) this.thread(k, k + ROWS, restX)
          if (j < ROWS - 1) this.thread(k, k + 1, restY)
          if (i < COLS - 1 && j < ROWS - 1) this.thread(k, k + ROWS + 1, diagonal)
        }
      // The held corner.
      for (let j = 0; j < 3; j++) {
        const k = ((COLS - 1) * ROWS + j) * 3
        pos[k] = pose.grip.x
        pos[k + 1] = pose.grip.y + j * restY * 0.6
        pos[k + 2] = 0
      }
    }
  }

  private thread(a: number, b: number, rest: number) {
    const p = this.pos
    a *= 3
    b *= 3
    const x = p[b] - p[a]
    const y = p[b + 1] - p[a + 1]
    const z = p[b + 2] - p[a + 2]
    const d = Math.sqrt(x * x + y * y + z * z)
    if (d <= rest) return
    const f = ((d - rest) / d) * 0.5
    p[a] += x * f
    p[a + 1] += y * f
    p[a + 2] += z * f
    p[b] -= x * f
    p[b + 1] -= y * f
    p[b + 2] -= z * f
  }

  /** Average x of the free end, which the curtain follows. */
  tail() {
    let x = 0
    for (let j = 0; j < ROWS; j++) x += this.pos[j * 3]
    return x / ROWS
  }

  draw(pose: SilkPose) {
    const { gl, pos, nor } = this
    for (let i = 0; i < COLS; i++)
      for (let j = 0; j < ROWS; j++) {
        const k = (i * ROWS + j) * 3
        const l = (Math.max(0, i - 1) * ROWS + j) * 3
        const r = (Math.min(COLS - 1, i + 1) * ROWS + j) * 3
        const u = (i * ROWS + Math.max(0, j - 1)) * 3
        const d = (i * ROWS + Math.min(ROWS - 1, j + 1)) * 3
        const ax = pos[r] - pos[l]
        const ay = pos[r + 1] - pos[l + 1]
        const az = (pos[r + 2] - pos[l + 2]) * 2.1
        const bx = pos[d] - pos[u]
        const by = pos[d + 1] - pos[u + 1]
        const bz = (pos[d + 2] - pos[u + 2]) * 2.1
        const x = ay * bz - az * by
        const y = az * bx - ax * bz
        const z = ax * by - ay * bx
        const m = Math.sqrt(x * x + y * y + z * z) || 1
        nor[k] = x / m
        nor[k + 1] = y / m
        nor[k + 2] = z / m
      }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (pose.opacity <= 0) return
    gl.uniform1f(this.uniforms.sweep, pose.sweep)
    gl.uniform1f(this.uniforms.opacity, pose.opacity)
    const ink = Math.min(1, Math.max(0, (pose.spread - 0.35) / 0.5))
    gl.uniform1f(this.uniforms.ink, ink * ink * (3 - 2 * ink))
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.pos)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers.nor)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor)
    gl.drawElements(gl.TRIANGLES, this.indices, gl.UNSIGNED_SHORT, 0)
  }

  dispose() {
    this.gl.deleteProgram(this.program)
    this.textures.forEach((t) => this.gl.deleteTexture(t))
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
