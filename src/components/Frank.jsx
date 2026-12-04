import { useEffect, useId, useRef } from 'react'
import poses from './frankPoses.json'
import { useFrank } from './FrankAssistant'
import { asset } from '../lib/assets'

// Prototype loops from Figma: after-delay Smart Animate with spring easing [mass, stiffness, damping]
const timelines = {
  front: [
    { delay: 1, spring: [1, 45, 15] },
    { delay: 10, spring: [1, 80, 20] },
    { delay: 200, spring: [1, 20, 10] },
    { delay: 2, spring: [1, 100, 15] },
    { delay: 1, spring: [1, 100, 15] },
  ],
  side: [
    { delay: 800, spring: [1, 80, 20] },
    { delay: 800, spring: [1, 100, 15] },
    { delay: 800, spring: [1, 100, 15] },
  ],
}

// Frank's body as rendered by Figma (blur and grain included), with the area each image covers in the first pose's frame
const bodies = {
  front: { file: 'frank-body-front.png', rect: [-16, -16, 170, 127] },
  side: { file: 'frank-body-side.png', rect: [-14.48, -16, 118.25, 96] },
}

const CLOSED = 96
const OPEN = 16

// Sample an SVG path into evenly spaced points, shifted into the pose frame
let probe
function sample(d, n, closed, ox, oy) {
  if (!probe) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', '0')
    svg.setAttribute('height', '0')
    svg.style.position = 'absolute'
    probe = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    svg.appendChild(probe)
    document.body.appendChild(svg)
  }
  probe.setAttribute('d', d)
  const length = probe.getTotalLength()
  let pts = Array.from({ length: n }, (_, i) => {
    const p = probe.getPointAtLength((length * i) / (closed ? n : n - 1))
    return [p.x - ox, p.y - oy]
  })
  if (closed) {
    const area = pts.reduce((sum, [x, y], i) => {
      const [nx, ny] = pts[(i + 1) % n]
      return sum + x * ny - nx * y
    }, 0)
    if (area < 0) pts.reverse()
    const start = pts.reduce((best, p, i) => (p[0] < pts[best][0] ? i : best), 0)
    pts = [...pts.slice(start), ...pts.slice(0, start)]
  }
  return pts
}

// Turn each pose into numbers that can be blended
const prepared = {}
function prepare(set) {
  if (prepared[set]) return prepared[set]
  prepared[set] = poses[set].map((p) => ({
    ...p,
    eye: sample(p.eye, CLOSED, true, p.ox, p.oy),
    squint: p.squint && p.squint.map((d) => sample(d, CLOSED, true, p.ox, p.oy)),
    mouth: sample(p.mouth, OPEN, false, p.ox, p.oy),
  }))
  return prepared[set]
}

const lerp = (a, b, t) => a + (b - a) * t
const lerpList = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const clamp = (v) => Math.min(1, Math.max(0, v))
const toPath = (pts, closed) => 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + (closed ? 'Z' : '')

// Blend two poses at spring progress t
function blend(a, b, t) {
  const pick = (key) => {
    if (a[key] && b[key]) return { from: a[key], to: b[key], opacity: 1 }
    if (a[key]) return { from: a[key], to: a[key], opacity: clamp(1 - t) }
    if (b[key]) return { from: b[key], to: b[key], opacity: clamp(t) }
    return null
  }
  const pupils = pick('pupils')
  const squint = pick('squint')
  return {
    body: lerpList(a.body, b.body, t),
    eye: toPath(a.eye.map((p, i) => lerpList(p, b.eye[i], t)), true),
    pupils: pupils && { opacity: pupils.opacity, list: pupils.from.map((p, i) => lerpList(p, pupils.to[i], t)) },
    squint: squint && { opacity: squint.opacity, list: squint.from.map((s, i) => toPath(s.map((p, j) => lerpList(p, squint.to[i][j], t)), true)) },
    mouth: toPath(a.mouth.map((p, i) => lerpList(p, b.mouth[i], t)), false),
    mouthOpacity: lerp(a.mouthOpacity, b.mouthOpacity, t),
  }
}

// Write a blended pose straight onto the SVG elements
function paint(el, f, base, rect) {
  const [cx, cy, rx, ry] = f.body
  const [bx, by, brx, bry] = base
  const sx = rx / brx
  const sy = ry / bry
  el.body.setAttribute('x', cx + (rect[0] - bx) * sx)
  el.body.setAttribute('y', cy + (rect[1] - by) * sy)
  el.body.setAttribute('width', rect[2] * sx)
  el.body.setAttribute('height', rect[3] * sy)
  el.eye.setAttribute('d', f.eye)
  el.eyeMask.setAttribute('d', f.eye)
  el.pupils.style.opacity = f.pupils ? f.pupils.opacity : 0
  if (f.pupils) {
    f.pupils.list.forEach(([x, y, r], i) => {
      el.pupil[i].setAttribute('cx', x)
      el.pupil[i].setAttribute('cy', y)
      el.pupil[i].setAttribute('r', r)
    })
  }
  el.squints.style.opacity = f.squint ? f.squint.opacity : 0
  if (f.squint) f.squint.list.forEach((d, i) => el.squint[i].setAttribute('d', d))
  el.mouth.setAttribute('d', f.mouth)
  el.mouth.setAttribute('opacity', f.mouthOpacity)
}

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Frank drawn from the Figma poses, looping through the prototype animation
export function FrankAnimated({ set = 'side', start = 0, viewBox, width, height, className = '' }) {
  const id = useId().replace(/:/g, '')
  const refs = useRef({ pupil: [], squint: [] })
  const first = poses[set][start]

  useEffect(() => {
    const list = prepare(set)
    const el = refs.current
    const steps = timelines[set]
    const base = list[0].body
    const rect = bodies[set].rect
    const draw = (f) => paint(el, f, base, rect)
    let from = start
    let x = 0
    let v = 0
    let waitUntil = performance.now() + steps[from].delay
    let last = performance.now()
    let frame

    draw(blend(list[from], list[from], 0))
    if (reduceMotion()) return

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      if (now >= waitUntil) {
        const to = (from + 1) % list.length
        const [m, k, c] = steps[from].spring
        v += ((-k * (x - 1) - c * v) / m) * dt
        x += v * dt
        draw(blend(list[from], list[to], x))
        if (Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.01) {
          from = to
          x = 0
          v = 0
          waitUntil = now + steps[from].delay
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [set, start])

  const r = refs.current
  return (
    <svg className={`frank-svg ${className}`} width={width} height={height} viewBox={viewBox} fill="none" aria-hidden="true">
      <defs>
        <mask id={`m${id}`} style={{ maskType: 'alpha' }} maskUnits="userSpaceOnUse" x="-60" y="-60" width="260" height="240">
          <path ref={(n) => (r.eyeMask = n)} fill="white" />
        </mask>
      </defs>
      <image ref={(n) => (r.body = n)} href={asset(bodies[set].file)} preserveAspectRatio="none" />
      <path ref={(n) => (r.eye = n)} fill="white" />
      <g mask={`url(#m${id})`}>
        <g ref={(n) => (r.pupils = n)}>
          <circle ref={(n) => (r.pupil[0] = n)} fill="black" />
          <circle ref={(n) => (r.pupil[1] = n)} fill="black" />
        </g>
        <g ref={(n) => (r.squints = n)}>
          <path ref={(n) => (r.squint[0] = n)} fill="black" />
          <path ref={(n) => (r.squint[1] = n)} fill="black" />
        </g>
      </g>
      <path ref={(n) => (r.mouth = n)} strokeWidth={first.mouthWidth} strokeLinecap="round" stroke="#920000" />
    </svg>
  )
}

// Placements measured from the Figma instances, in pose-frame units
const placements = {
  fab: { box: [48.125, 40], viewBox: '0 0 77 64' },
  pill: { box: [29.316, 29.316], viewBox: '10.3 -5.26 75.65 75.65' },
}

export function FrankArt({ variant = 'fab' }) {
  const p = placements[variant]
  return (
    <span className="frank-art" style={{ width: p.box[0], height: p.box[1] }}>
      <FrankAnimated set="side" viewBox={p.viewBox} width={p.box[0]} height={p.box[1]} />
    </span>
  )
}

// Floating Frank button: opens the assistant panel
export default function Frank() {
  const { openPanel, panelOpen, chatOpen } = useFrank()
  return (
    <button type="button" className={`frank-fab ${panelOpen || chatOpen ? 'frank-fab-hidden' : ''}`} onClick={openPanel} aria-label="Open Frank, your assistant" aria-expanded={panelOpen}>
      <FrankArt />
    </button>
  )
}
