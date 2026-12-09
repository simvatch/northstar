// Figma corner smoothing: one corner's curve measurements
function cornerParams(radius, smoothing, budget) {
  const r = Math.min(radius, budget)
  let s = smoothing
  let p = (1 + s) * r
  const maxSmoothing = budget / r - 1
  s = Math.max(0, Math.min(s, maxSmoothing))
  p = Math.min(p, budget)

  const rad = (deg) => (deg * Math.PI) / 180
  const arcMeasure = 90 * (1 - s)
  const arc = Math.sin(rad(arcMeasure / 2)) * r * Math.sqrt(2)
  const alpha = (90 - arcMeasure) / 2
  const p3ToP4 = r * Math.tan(rad(alpha / 2))
  const beta = 45 * s
  const c = p3ToP4 * Math.cos(rad(beta))
  const d = c * Math.tan(rad(beta))
  const b = (p - arc - c - d) / 3
  const a = 2 * b
  return { r, a, b, c, d, p, arc }
}

const n = (v) => Math.round(v * 1000) / 1000

// Figma corner smoothing: SVG path of a smoothed rounded rectangle
export function squirclePath(width, height, radius, smoothing = 0.6) {
  if (!width || !height) return ''
  const k = cornerParams(radius, smoothing, Math.min(width, height) / 2)
  const { r, a, b, c, d, p, arc } = k
  return [
    `M ${n(width - p)} 0`,
    `c ${n(a)} 0 ${n(a + b)} 0 ${n(a + b + c)} ${n(d)}`,
    `a ${n(r)} ${n(r)} 0 0 1 ${n(arc)} ${n(arc)}`,
    `c ${n(d)} ${n(c)} ${n(d)} ${n(b + c)} ${n(d)} ${n(a + b + c)}`,
    `L ${n(width)} ${n(height - p)}`,
    `c 0 ${n(a)} 0 ${n(a + b)} ${n(-d)} ${n(a + b + c)}`,
    `a ${n(r)} ${n(r)} 0 0 1 ${n(-arc)} ${n(arc)}`,
    `c ${n(-c)} ${n(d)} ${n(-(b + c))} ${n(d)} ${n(-(a + b + c))} ${n(d)}`,
    `L ${n(p)} ${n(height)}`,
    `c ${n(-a)} 0 ${n(-(a + b))} 0 ${n(-(a + b + c))} ${n(-d)}`,
    `a ${n(r)} ${n(r)} 0 0 1 ${n(-arc)} ${n(-arc)}`,
    `c ${n(-d)} ${n(-c)} ${n(-d)} ${n(-(b + c))} ${n(-d)} ${n(-(a + b + c))}`,
    `L 0 ${n(p)}`,
    `c 0 ${n(-a)} 0 ${n(-(a + b))} ${n(d)} ${n(-(a + b + c))}`,
    `a ${n(r)} ${n(r)} 0 0 1 ${n(arc)} ${n(-arc)}`,
    `c ${n(c)} ${n(-d)} ${n(b + c)} ${n(-d)} ${n(a + b + c)} ${n(-d)}`,
    'Z',
  ].join(' ')
}
