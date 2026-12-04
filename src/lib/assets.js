// Figma asset lookup by file name
const files = import.meta.glob('../assets/figma/*', { eager: true, import: 'default' })

const byName = {}
for (const [path, url] of Object.entries(files)) {
  byName[path.split('/').pop()] = url
}

export function asset(name) {
  const url = byName[name]
  if (!url) console.warn(`Missing asset: ${name}`)
  return url
}
