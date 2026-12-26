import { clamp } from './motion'

/*
 * FLIGHT — the choreography of the opening, separate from how it is drawn.
 *
 * The dove climbs in from the lower left, turns high on the right as a length
 * of silk drifts down behind it, glides back, catches the silk, turns again and
 * draws it out across the screen. It holds while the name is read, then leaves
 * upwards and takes the silk, and the curtain, with it.
 *
 * All times are seconds. Change TEMPO to slow down or speed up the whole piece.
 */

const TEMPO = 0.82

export const CUES = {
  silkFalls: 3.4 * TEMPO,
  catch: 6.5 * TEMPO,
  drawn: 9.9 * TEMPO,
  leave: 12.9 * TEMPO,
  end: 16 * TEMPO,
}

export interface Stage {
  w: number
  h: number
  dove: number
  silkW: number
  silkH: number
}

export function stageFor(w: number, h: number): Stage {
  const narrow = w < 700
  const silkW = narrow ? w * 0.73 : Math.min(w * 0.64, 1180)
  return {
    w,
    h,
    dove: clamp(w * 0.19, 132, 270),
    silkW,
    silkH: Math.min(narrow ? silkW * 0.66 : silkW * 0.32, h * 0.44),
  }
}

type Key = [t: number, x: number, y: number, size: number]

/** Keyframes in fractions of the stage, joined by a smooth curve. */
function keys(s: Stage): Key[] {
  // Where the dove hovers so that the banner hangs centred. Its feet sit
  // behind and below its centre (see `feet`).
  // On a narrow screen it stays far enough in to be seen whole.
  const hx = Math.min(0.5 + s.silkW / 2 / s.w + (s.dove * 0.2) / s.w, 1 - (s.dove * 0.42) / s.w)
  const hy = 0.5 - s.silkH / 2 / s.h - (s.dove * 0.2) / s.h
  return [
    [0, -0.2, 0.86, 0.82],
    [1.3, 0.16, 0.62, 0.95],
    [2.4, 0.5, 0.32, 0.84],
    [3.3, 0.76, 0.19, 0.66],
    [4.05, 0.82, 0.31, 0.68],
    [4.95, 0.6, 0.47, 0.88],
    [5.8, 0.3, 0.51, 1.04],
    [6.5, 0.16, 0.44, 1.06],
    [7.25, 0.22, 0.34, 1.02],
    [8.4, 0.5, hy + 0.05, 1],
    [9.6, hx - 0.03, hy + 0.005, 1],
    [10.4, hx, hy, 1],
    [12.4, hx + 0.006, hy - 0.006, 1],
    [13.2, hx + 0.09, hy - 0.05, 1],
    [14.4, 1.5, -0.12, 1.1],
    [16, 2.5, -0.5, 1.2],
  ].map(([t, ...rest]) => [t * TEMPO, ...rest] as Key)
}

export interface Point {
  x: number
  y: number
  size: number
}

export function flightPath(s: Stage): (t: number) => Point {
  const k = keys(s)
  const slope = (i: number, a: 1 | 2 | 3) => {
    const p = k[Math.max(0, i - 1)]
    const n = k[Math.min(k.length - 1, i + 1)]
    return (n[a] - p[a]) / (n[0] - p[0])
  }
  return (t) => {
    t = clamp(t, 0, k[k.length - 1][0])
    let i = 0
    while (i < k.length - 2 && t > k[i + 1][0]) i++
    const span = k[i + 1][0] - k[i][0]
    const u = (t - k[i][0]) / span
    const at = (a: 1 | 2 | 3) => {
      const u2 = u * u
      const u3 = u2 * u
      return (
        (2 * u3 - 3 * u2 + 1) * k[i][a] +
        (u3 - 2 * u2 + u) * span * slope(i, a) +
        (3 * u2 - 2 * u3) * k[i + 1][a] +
        (u3 - u2) * span * slope(i + 1, a)
      )
    }
    return { x: at(1) * s.w, y: at(2) * s.h, size: at(3) * s.dove }
  }
}

export const smooth = (a: number, b: number, t: number) => {
  const u = clamp((t - a) / (b - a))
  return u * u * u * (u * (u * 6 - 15) + 10)
}

/** The dove's attitude, eased from its motion so that turns take time. */
export class Dove {
  facing = 1
  pitch = 0
  phase = 0
  effort = 1

  update(dt: number, vx: number, vy: number, stage: Stage, carrying: boolean) {
    const speed = vx / stage.w
    if (Math.abs(speed) > 0.05) {
      const want = Math.sign(speed)
      this.facing += clamp(want - this.facing, -1, 1) * Math.min(1, dt * 5)
    }
    const climb = Math.atan2(vy, Math.abs(vx) + stage.w * 0.12)
    this.pitch += (clamp(climb * 38, -26, 20) - this.pitch) * Math.min(1, dt * 4)
    // It works its wings when climbing or carrying and glides when it can.
    const want = clamp(0.55 - (vy / stage.h) * 1.9 + (carrying ? 0.35 : 0), 0.16, 1)
    this.effort += (want - this.effort) * Math.min(1, dt * 2.6)
    this.phase += dt * Math.PI * 2 * (0.95 + this.effort * 0.95)
  }

  /** Mirroring through edge-on, never quite to nothing. */
  get flip() {
    const f = Math.sin((this.facing * Math.PI) / 2)
    return Math.abs(f) < 0.14 ? (f < 0 ? -0.14 : 0.14) : f
  }

  /** Degrees; 24 tips the upright dove of the mark into level flight. */
  get lean() {
    return 24 + this.pitch
  }

  /** −1 wings down … 1 wings up, settling into a raised glide. */
  get wing() {
    return 0.62 * (1 - this.effort) + Math.sin(this.phase) * this.effort
  }

  /** Offset of the feet from the centre of the dove. */
  feet(size: number) {
    const a = (this.lean * Math.PI) / 180
    const x = -0.1 * size
    const y = 0.25 * size
    return { x: (x * Math.cos(a) - y * Math.sin(a)) * this.flip, y: x * Math.sin(a) + y * Math.cos(a) }
  }
}
