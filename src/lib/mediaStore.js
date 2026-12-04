// Photos, videos, documents and voice notes live in IndexedDB; saved chats keep only a "media:<id>" reference
const DB = 'northstar-media'
const STORE = 'files'
export const MEDIA = 'media:'

let opening
function db() {
  if (!opening) {
    opening = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }
  return opening
}

function run(mode, fn) {
  return db().then(
    (d) =>
      new Promise((resolve, reject) => {
        const tx = d.transaction(STORE, mode)
        const req = fn(tx.objectStore(STORE))
        tx.oncomplete = () => resolve(req.result)
        tx.onerror = () => reject(tx.error)
      }),
  )
}

export const putMedia = (ref, blob) => run('readwrite', (s) => s.put(blob, ref))
export const getMedia = (ref) => run('readonly', (s) => s.get(ref))

// One object URL per stored file, reused for the whole session
const urls = new Map()
export function urlFor(ref, blob) {
  if (!urls.has(ref)) urls.set(ref, URL.createObjectURL(blob))
  return urls.get(ref)
}

export async function loadUrls(refs) {
  const out = {}
  await Promise.all(
    refs.map(async (ref) => {
      if (urls.has(ref)) return (out[ref] = urls.get(ref))
      const blob = await getMedia(ref).catch(() => null)
      if (blob) out[ref] = urlFor(ref, blob)
    }),
  )
  return out
}

// Shrink camera photos so they decode and scroll quickly on phones
export async function shrinkPhoto(file, max = 1600) {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size < 600e3) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    return await new Promise((resolve) => canvas.toBlob((b) => resolve(b || file), 'image/jpeg', 0.85))
  } catch {
    return file
  }
}
