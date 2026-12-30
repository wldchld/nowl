/** A small plucked-string synth (Karplus-Strong), so note cards can be heard without audio files. */
let ctx: AudioContext | undefined
let playing: AudioBufferSourceNode[] = []

export const pluckAvailable = typeof window !== 'undefined' && 'AudioContext' in window

function buffer(ac: AudioContext, midi: number) {
  const rate = ac.sampleRate
  const period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)))
  const out = ac.createBuffer(1, Math.round(rate * 1.4), rate)
  const d = out.getChannelData(0)
  for (let i = 0; i < d.length; i++) {
    d[i] = i < period ? Math.random() * 2 - 1 : 0.498 * (d[i - period] + d[i - period + 1])
  }
  return out
}

/** Play MIDI notes one after another; chords ring into each other like a slow strum */
export function pluck(notes: number[], gap = 0.28) {
  if (!pluckAvailable) return
  const ac = (ctx ??= new AudioContext())
  void ac.resume()
  for (const s of playing) s.stop()
  playing = notes.map((midi, i) => {
    const src = ac.createBufferSource()
    const gain = ac.createGain()
    const at = ac.currentTime + i * gap
    src.buffer = buffer(ac, midi)
    gain.gain.setValueAtTime(0.22, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 1.4)
    src.connect(gain).connect(ac.destination)
    src.start(at)
    return src
  })
}
