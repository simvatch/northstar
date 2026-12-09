// Timestamp for a time on a day relative to today
export function at(daysAgo, hours, minutes) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hours, minutes, 0, 0)
  return d.toISOString()
}

function startOfDay(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Day key used for grouping
export function dayKey(iso) {
  return startOfDay(iso)
}

// Today / Yesterday / weekday date label
export function dayLabel(iso) {
  const diff = Math.round((startOfDay(new Date()) - startOfDay(iso)) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  const d = new Date(iso)
  const opts = diff < 7 ? { weekday: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }
  if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric'
  return d.toLocaleDateString('en-GB', opts)
}

// Monday that starts the week, used for grouping
export function weekKey(iso) {
  const d = new Date(startOfDay(iso))
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}

// Week range such as Week 7-13 Dec
export function weekLabel(iso) {
  const start = new Date(weekKey(iso))
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const month = (d) => d.toLocaleDateString('en-GB', { month: 'short' })
  const year = end.getFullYear() !== new Date().getFullYear() ? ` ${end.getFullYear()}` : ''
  if (start.getMonth() === end.getMonth()) return `Week ${start.getDate()}-${end.getDate()} ${month(end)}${year}`
  return `Week ${start.getDate()} ${month(start)}-${end.getDate()} ${month(end)}${year}`
}

// Short date such as 10 Jun
export function shortDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

// Clock time such as 12:05 PM
export function timeLabel(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

// Seconds as m:ss
export function duration(seconds) {
  const s = Math.max(0, Math.round(seconds || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
