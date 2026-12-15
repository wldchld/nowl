import { signal } from '@preact/signals'
import { settings } from './state'
import { similarity } from './text'

export const ttsAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Spanish voices installed on this device (fills in asynchronously) */
export const voiceList = signal<SpeechSynthesisVoice[]>([])

function refreshVoices() {
  voiceList.value = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'))
}
if (ttsAvailable) {
  refreshVoices()
  speechSynthesis.addEventListener('voiceschanged', refreshVoices)
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const es = voiceList.value
  const chosen = es.find((v) => v.name === settings.value.voice)
  if (chosen) return chosen
  for (const want of ['es-mx', 'es-us', 'es-419']) {
    const v = es.find((v) => v.lang.toLowerCase().replace('_', '-') === want)
    if (v) return v
  }
  return es[0]
}

export function say(text: string, slow = false) {
  if (!ttsAvailable) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice()
  u.lang = v?.lang ?? 'es-MX'
  if (v) u.voice = v
  u.rate = settings.value.rate * (slow ? 0.6 : 1)
  speechSynthesis.speak(u)
}

// ---- Speech recognition (Web Speech API: free, Chrome/Edge/Safari; not Firefox) ----

const Recognition: any =
  typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : undefined

export const sttAvailable = !!Recognition

/** Resolves with alternative transcripts; rejects with Error(code) e.g. 'not-allowed', 'no-speech'. */
export function listenOnce(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const r = new Recognition()
    r.lang = 'es-MX'
    r.interimResults = false
    r.maxAlternatives = 5
    let got = false
    r.onresult = (e: any) => {
      got = true
      resolve(Array.from(e.results[0] as ArrayLike<any>).map((a) => a.transcript as string))
    }
    r.onerror = (e: any) => reject(new Error(e.error))
    r.onend = () => {
      if (!got) reject(new Error('no-speech'))
    }
    try {
      r.start()
    } catch (e) {
      reject(e)
    }
  })
}

/** Best similarity (0..1) of any recognized alternative against the accepted texts */
export function scoreSpeech(alts: string[], targets: string[]) {
  let best = 0
  for (const a of alts) for (const t of targets) best = Math.max(best, similarity(a, t))
  return best
}
