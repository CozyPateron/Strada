import passoSera from './passo-sera.js'

export const tracks = [passoSera]

const requested = (() => {
  try {
    const id = new URLSearchParams(globalThis.location?.search ?? '').get('track')
    return tracks.find(track => track.id === id)
  } catch {}
})()

// Route geometry is built once at module load, so the chosen track is fixed
// for the lifetime of the page. `?track=<id>` picks it; the first is default.
export const track = requested || tracks[0]
export const trackById = id => tracks.find(entry => entry.id === id) || tracks[0]
