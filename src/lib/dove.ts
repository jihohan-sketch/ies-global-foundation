import { clamp } from './motion'
import type { Dove } from './flight'

/*
 * DOVE — draws the dove of the mark as something that flies.
 *
 * The artwork is three pictures (body, near wing, far wing). Each is laid on a
 * mesh and bent every frame: the wings beat from the shoulder and the bend
 * travels out to the tip, the tail fans and trims, the head stays level, and a
 * turn goes through a head-on view with the wings spread.
 *
 * Artwork coordinates are pixels of the original 470 × 465 pictures.
 */

const ART_W = 470
const ART_H = 465
/** The canvas is larger than the dove, so that no wing beat is cut off. */
export const DOVE_VIEW = 2

type V = readonly [number, number]
const RAD = Math.PI / 180
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (a: number, b: number, v: number) => {
  const u = clamp((v - a) / (b - a))
  return u * u * (3 - 2 * u)
}

interface WingArt {
  hinge: V
  tip: V
  /** 1 or −1: which side of the span the leading edge is on. */
  lead: 1 | -1
  /** Flap angle at which the wing was drawn. */
  rest: number
  /** Where the span points on screen when the wing is held level. */
  side: V
  /** Turn of the chord, in degrees, between the drawn wing and a lowered one. */
  swing: number
  /** Flap angles between which the chord swings. */
  swingFrom: number
  /** Towards the viewer (1) or away (−1). */
  depth: 1 | -1
}

const NEAR: WingArt = {
  hinge: [205, 230], tip: [14, 11], lead: 1, rest: 60, side: [-0.8, 0.1], swing: 50, swingFrom: 5, depth: 1,
}
const FAR: WingArt = {
  hinge: [275, 235], tip: [455, 48], lead: -1, rest: 55, side: [0.95, -0.02], swing: 75, swingFrom: 55, depth: -1,
}

const SPAN = 30
const CHORD = 10
const BODY = 26

class Mesh {
  readonly pos: Float32Array
  readonly uv: Float32Array
  readonly shade: Float32Array
  readonly index: Uint16Array
  readonly cols: number
  readonly rows: number
  constructor(cols: number, rows: number) {
    this.cols = cols
    this.rows = rows
    const n = (cols + 1) * (rows + 1)
    this.pos = new Float32Array(n * 2)
    this.uv = new Float32Array(n * 2)
    this.shade = new Float32Array(n)
    const index: number[] = []
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i
        index.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1)
      }
    this.index = new Uint16Array(index)
  }
}

const VERT = `attribute vec2 pos; attribute vec2 uv; attribute float shade;
varying vec2 vuv; varying float vs;
void main(){ vuv = uv; vs = shade; gl_Position = vec4(pos, 0.0, 1.0); }`
const FRAG = `precision mediump float; uniform sampler2D art; varying vec2 vuv; varying float vs;
void main(){
  if (vuv.x < 0.0 || vuv.y < 0.0 || vuv.x > 1.0 || vuv.y > 1.0) discard;
  vec4 c = texture2D(art, vuv);
  gl_FragColor = vec4(c.rgb * mix(vec3(0.66, 0.76, 0.93), vec3(1.0), vs), c.a);
}`

/** Centre line of the body, tail to head, about which it narrows in a turn. */
const axisX = (y: number) => mix(262, 128, (y - 165) / 255)

export class DovePainter {
  private readonly gl: WebGLRenderingContext
  private readonly program: WebGLProgram
  private readonly body = new Mesh(BODY, BODY)
  private readonly wing = new Mesh(SPAN, CHORD)
  private readonly textures: WebGLTexture[] = []
  private readonly buffers: WebGLBuffer[] = []
  private ready = false
  private dead = false

  static create(canvas: HTMLCanvasElement, art: { far: string; body: string; near: string }) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
    if (!gl) return null
    const program = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(program, s)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
    return new DovePainter(gl, program, [art.far, art.body, art.near])
  }

  private constructor(gl: WebGLRenderingContext, program: WebGLProgram, art: string[]) {
    this.gl = gl
    this.program = program
    gl.useProgram(program)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    this.buffers = Array.from({ length: 4 }, () => gl.createBuffer())
    const { body } = this
    for (let j = 0, k = 0; j <= BODY; j++)
      for (let i = 0; i <= BODY; i++, k++) {
        body.uv[k * 2] = i / BODY
        body.uv[k * 2 + 1] = j / BODY
        body.shade[k] = 1
      }
    Promise.all(art.map((src) => this.load(src)))
      .then((t) => {
        if (this.dead) return
        this.textures.push(...t)
        this.ready = true
      })
      .catch(() => {})
  }

  private async load(src: string) {
    const img = new Image()
    img.src = src
    await img.decode()
    // A power-of-two copy allows mipmaps, which keep a small dove smooth.
    const c = document.createElement('canvas')
    c.width = c.height = 512
    c.getContext('2d')!.drawImage(img, 0, 0, 512, 512)
    const { gl } = this
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }

  resize(px: number) {
    const { canvas } = this.gl
    canvas.width = canvas.height = Math.round(px)
    this.gl.viewport(0, 0, canvas.width, canvas.height)
  }

  /** Places an artwork point: tips it to the flying attitude, then turns it. */
  private place(m: Mesh, k: number, x: number, y: number, z: number, d: Dove, isBody: boolean, raise = 0) {
    const a = d.lean * RAD
    const c = Math.cos(a)
    const s = Math.sin(a)
    const yaw = d.yaw
    const cy = Math.cos(yaw)
    const cx = ART_W / 2
    const cyy = ART_H / 2
    let sx: number
    if (isBody) {
      // Seen head-on the centre line stands upright but the body stays round,
      // so it never thins to a card.
      const ax = axisX(y)
      const line = (ax - cx) * c - (y - cyy) * s
      const off = (x - ax) * c
      sx = line * cy + off * (cy < 0 ? -1 : 1) * (0.62 + 0.38 * Math.abs(cy))
    } else {
      sx = ((x - cx) * c - (y - cyy) * s) * cy + z * Math.sin(yaw)
    }
    // Head-on, the wings tilt back to brake, so their breadth faces the viewer.
    const sy = (x - cx) * s + (y - cyy) * c - raise * Math.sin(yaw) * 0.8
    m.pos[k * 2] = (sx / ART_W) * (2 / DOVE_VIEW)
    m.pos[k * 2 + 1] = (-sy / ART_H) * (2 / DOVE_VIEW)
  }

  private shapeBody(d: Dove) {
    const m = this.body
    const tail = d.tail * RAD
    const head = d.head * RAD
    for (let k = 0; k < m.uv.length / 2; k++) {
      let x = m.uv[k * 2] * ART_W
      let y = m.uv[k * 2 + 1] * ART_H
      // Tail: hinged where it leaves the body, and opened like a fan.
      const along = (x - 185) * -0.5 + (y - 312) * 0.87
      if (along > 0) {
        const w = ease(0, 90, along)
        const across = (x - 185) * 0.87 + (y - 312) * 0.5
        const t = tail * w + (across / 100) * d.fan * w * 0.32
        const rx = x - 185
        const ry = y - 312
        x = 185 + rx * Math.cos(t) + ry * Math.sin(t)
        y = 312 - rx * Math.sin(t) + ry * Math.cos(t)
      }
      // Head: turned at the neck.
      const w = 1 - ease(178, 238, m.uv[k * 2 + 1] * ART_H)
      if (w > 0) {
        const t = head * w
        const rx = x - 236
        const ry = y - 222
        x = 236 + rx * Math.cos(t) - ry * Math.sin(t)
        y = 222 + rx * Math.sin(t) + ry * Math.cos(t)
      }
      this.place(m, k, x, y, 0, d, true)
    }
  }

  private shapeWing(w: WingArt, d: Dove) {
    const m = this.wing
    const [hx, hy] = w.hinge
    const len = Math.hypot(w.tip[0] - hx, w.tip[1] - hy)
    const nx = (w.tip[0] - hx) / len
    const ny = (w.tip[1] - hy) / len
    // Leading edge, square to the span.
    const lx = -ny * w.lead
    const ly = nx * w.lead
    const rest = w.rest * RAD
    const ux = (nx - w.side[0] * Math.cos(rest)) / Math.sin(rest)
    const uy = (ny - w.side[1] * Math.cos(rest)) / Math.sin(rest)
    const chordAngle = Math.atan2(ly, lx)
    const from = -60
    const to = 330
    const ds = (to - from) / SPAN

    for (let j = 0; j <= CHORD; j++) {
      // From behind the trailing feathers to in front of the leading edge.
      const c = mix(-135, 75, j / CHORD)
      // The trailing feathers are soft: they follow the arm a moment later.
      const trail = clamp(-c / 110)
      let x = hx + nx * from
      let y = hy + ny * from
      let z = 0
      for (let i = 0; i <= SPAN; i++) {
        const s = from + ds * i
        const u = clamp(s / len)
        const k = j * (SPAN + 1) + i
        const beat = d.beat(u, trail)
        // The shoulder itself hardly moves, so the wing stays joined on.
        const root = ease(-0.02, 0.24, s / len)
        const phi = mix(w.rest, beat.angle, root)
        const p = phi * RAD
        if (i > 0) {
          const reach = 1 - beat.fold * u
          x += (ux * Math.sin(p) + w.side[0] * Math.cos(p)) * ds * reach
          y += (uy * Math.sin(p) + w.side[1] * Math.cos(p)) * ds * reach
          z += w.depth * Math.cos(p) * ds * reach * (s > 0 ? 1 : 0)
        }
        const swing = ease(w.swingFrom, -45, phi)
        const ca = chordAngle + (w.swing * RAD * swing)
        const width = c * (1 - 0.16 * beat.fold * u)
        this.place(m, k, x + Math.cos(ca) * width, y + Math.sin(ca) * width, z, d, false, width * root)
        m.uv[k * 2] = (hx + nx * s + lx * c) / ART_W
        m.uv[k * 2 + 1] = (hy + ny * s + ly * c) / ART_H
        // Light from above: a level wing catches it, a steep one falls off.
        const lit = 0.5 + 0.5 * Math.cos((phi - 25) * RAD * 1.35)
        m.shade[k] = mix(1, clamp(lit) * (w.depth > 0 ? 1 : 0.86), root)
      }
    }
  }

  private paint(m: Mesh, texture: WebGLTexture) {
    const { gl, program } = this
    gl.bindTexture(gl.TEXTURE_2D, texture)
    ;([['pos', m.pos, 2], ['uv', m.uv, 2], ['shade', m.shade, 1]] as const).forEach(([name, data, size], i) => {
      const at = gl.getAttribLocation(program, name)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffers[i])
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0)
    })
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.buffers[3])
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, gl.DYNAMIC_DRAW)
    gl.drawElements(gl.TRIANGLES, m.index.length, gl.UNSIGNED_SHORT, 0)
  }

  draw(d: Dove) {
    if (!this.ready) return
    const { gl } = this
    gl.clear(gl.COLOR_BUFFER_BIT)
    this.shapeWing(FAR, d)
    this.paint(this.wing, this.textures[0])
    this.shapeBody(d)
    this.paint(this.body, this.textures[1])
    this.shapeWing(NEAR, d)
    this.paint(this.wing, this.textures[2])
  }

  dispose() {
    this.dead = true
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
