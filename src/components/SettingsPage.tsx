import { signal } from '@preact/signals'
import { useEffect, useRef, useState } from 'preact/hooks'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { courses } from '../courses'
import { say, sttAvailable, ttsAvailable, voiceList } from '../lib/speech'
import { SINGLE_MAX, decodeProgress, encodeProgress, extractCode, makeAssembler, makeLink, toFrames } from '../lib/sync'
import { mergeProgress, meta, patchMeta, patchSettings, progress, resetProgress, settings } from '../lib/state'
import { Icon } from './Icon'

export const flash = signal('')

/** Decode a code/link, merge into local progress, report what changed */
export function importCode(text: string): boolean {
  const inc = decodeProgress(extractCode(text), courses)
  if (!inc) {
    flash.value = "That code didn't work. Is it complete?"
    return false
  }
  const { newItems } = mergeProgress(inc)
  flash.value = newItems ? `Imported: ${newItems} new phrases. Existing progress was kept.` : 'Imported. Nothing new, you were already up to date.'
  return true
}

/** Camera scanner. Understands single-QR links and multi-frame transfers. */
function Scanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [err, setErr] = useState('')
  const [partial, setPartial] = useState('')

  useEffect(() => {
    let stop = false
    let stream: MediaStream | undefined
    const assemble = makeAssembler()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s
        const v = video.current!
        v.srcObject = s
        v.play()
        const tick = () => {
          if (stop) return
          if (v.readyState === v.HAVE_ENOUGH_DATA) {
            canvas.width = v.videoWidth
            canvas.height = v.videoHeight
            ctx.drawImage(v, 0, 0)
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
            const q = jsQR(img.data, img.width, img.height)
            if (q?.data) {
              const r = assemble(q.data)
              if (r.kind === 'code') return onCode(r.code)
              if (r.kind === 'partial') setPartial(`Received ${r.have} of ${r.total} frames. Keep the camera on the code.`)
            }
          }
          requestAnimationFrame(tick)
        }
        tick()
      })
      .catch(() => setErr('Camera not available or blocked.'))
    return () => {
      stop = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div class="scanner">
      <video ref={video} playsInline muted />
      <div class="sub">{err || partial || 'Point the camera at the code on your other device'}</div>
      <button class="btn" onClick={onClose} type="button">Cancel</button>
    </div>
  )
}

/** Shows one QR, or cycles through several frames when the progress is too big for one */
function QrView({ code, link }: { code: string; link: string }) {
  const [images, setImages] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    let cancelled = false
    const texts = link.length <= SINGLE_MAX ? [link] : toFrames(code)
    Promise.all(texts.map((t) => QRCode.toDataURL(t, { errorCorrectionLevel: 'L', margin: 2, width: 420 })))
      .then((imgs) => {
        if (cancelled) return
        setImages(imgs)
        setFrame(0)
        setErr('')
      })
      .catch(() => {
        if (cancelled) return
        setImages([])
        setErr('Could not make a QR code. Use the link, file or copy instead.')
      })
    return () => {
      cancelled = true
    }
  }, [code, link])

  useEffect(() => {
    if (images.length < 2) return
    const id = setInterval(() => setFrame((f) => (f + 1) % images.length), 700)
    return () => clearInterval(id)
  }, [images])

  if (err) return <p class="sub">{err}</p>
  if (!images.length) return null
  return (
    <>
      <img class="qr" src={images[frame]} alt="Progress QR code" />
      {images.length > 1 ? (
        <p class="sub">
          Large progress: this code flips through {images.length} frames ({frame + 1}/{images.length}). On the other device, use <b>Scan code</b> in this app and hold it steady until it says done.
        </p>
      ) : (
        <p class="sub">Scan with the other device's normal camera to open the app with your progress.</p>
      )}
    </>
  )
}

function SyncSection() {
  const [paste, setPaste] = useState('')
  const [scanning, setScanning] = useState(false)
  const p = progress.value
  const code = encodeProgress(p)
  const link = makeLink(code)
  const empty = !Object.keys(p.items).length

  const copy = async (t: string, what: string) => {
    try {
      await navigator.clipboard.writeText(t)
      flash.value = `${what} copied`
    } catch {
      flash.value = 'Copy failed. Long-press the text field to copy.'
    }
    patchMeta({ lastExport: Date.now() })
  }

  const share = async () => {
    try {
      await navigator.share({ title: 'Nowl progress', url: link })
      patchMeta({ lastExport: Date.now() })
    } catch {
      /* cancelled */
    }
  }

  const download = () => {
    const blob = new Blob([JSON.stringify({ app: 'nowl', code, link })], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `nowl-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    patchMeta({ lastExport: Date.now() })
  }

  const readFile = async (f: File | undefined) => {
    if (f) importCode(await f.text())
  }

  return (
    <section class="card">
      <h2>Move progress between devices</h2>
      <p class="note">
        Syncing <b>merges</b> progress and never overwrites, so you can sync in either direction, as often as you like.
      </p>

      <h3>Send from this device</h3>
      {empty ? (
        <p class="sub">No progress yet.</p>
      ) : (
        <>
          <QrView code={code} link={link} />
          <div class="row wrap">
            {'share' in navigator && <button class="btn primary" onClick={share} type="button">Share link</button>}
            <button class="btn" onClick={() => copy(link, 'Link')} type="button">Copy link</button>
            <button class="btn" onClick={download} type="button">Save file</button>
          </div>
          <p class="sub">
            Tips: the link <b>is</b> your progress, nothing is stored on a server. <b>Bookmark</b> it and your browser will sync it to your other devices, or <b>share it to yourself</b> (a notes app, email or a chat with yourself). Open it on the other device to merge.
          </p>
        </>
      )}
      <p class="sub">{meta.value.lastExport ? `Last exported ${new Date(meta.value.lastExport).toLocaleString()}` : 'Never exported. Back up now and then.'}</p>

      <h3>Receive on this device</h3>
      <div class="row wrap">
        {typeof navigator.mediaDevices?.getUserMedia === 'function' && (
          <button class="btn primary" onClick={() => setScanning(true)} type="button">Scan code</button>
        )}
        <label class="btn">
          Open file
          <input type="file" accept=".json,application/json" hidden onChange={(e) => readFile((e.target as HTMLInputElement).files?.[0])} />
        </label>
      </div>
      <textarea class="text-input" rows={3} placeholder="…or paste a link or code here" value={paste} onInput={(e) => setPaste((e.target as HTMLTextAreaElement).value)} />
      <button
        class="btn"
        disabled={!paste.trim()}
        onClick={() => {
          if (importCode(paste)) setPaste('')
        }}
        type="button"
      >
        Import
      </button>
      {scanning && (
        <Scanner
          onClose={() => setScanning(false)}
          onCode={(c) => {
            setScanning(false)
            importCode(c)
          }}
        />
      )}
    </section>
  )
}

export function SettingsPage() {
  const s = settings.value
  const voices = voiceList.value
  return (
    <div class="page">
      <a class="back" href="#/"><Icon name="back" size={18} /> Contents</a>
      <h1>Settings</h1>

      <SyncSection />

      <section class="card">
        <h2>Audio</h2>
        {ttsAvailable ? (
          <>
            <label class="field">
              Voice
              <select value={s.voice} onChange={(e) => patchSettings({ voice: (e.target as HTMLSelectElement).value })}>
                <option value="">Automatic (prefers Latin American)</option>
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                ))}
              </select>
            </label>
            <label class="field">
              Speed {s.rate.toFixed(2)}
              <input type="range" min="0.5" max="1.2" step="0.05" value={s.rate} onInput={(e) => patchSettings({ rate: Number((e.target as HTMLInputElement).value) })} />
            </label>
            <button class="btn" onClick={() => say('Hola, ¿cómo estás? Me llamo Ana.')} type="button">Test voice</button>
            {!voices.length && <p class="sub">No Spanish voices found on this device. Install one in your system settings.</p>}
          </>
        ) : (
          <p class="sub">Text-to-speech is not available in this browser.</p>
        )}
        <label class="check">
          <input type="checkbox" checked={s.listening} onChange={(e) => patchSettings({ listening: (e.target as HTMLInputElement).checked })} />
          Listening exercises (turn off on the bus: they become text questions)
        </label>
        <label class="check">
          <input type="checkbox" checked={s.autoplay} onChange={(e) => patchSettings({ autoplay: (e.target as HTMLInputElement).checked })} />
          Read the answer aloud after each exercise
        </label>
        <label class="check">
          <input type="checkbox" checked={s.speaking} disabled={!sttAvailable} onChange={(e) => patchSettings({ speaking: (e.target as HTMLInputElement).checked })} />
          Speaking exercises {sttAvailable ? '' : '(not supported in this browser)'}
        </label>
      </section>

      <section class="card">
        <h2>Data</h2>
        <button
          class="btn danger"
          onClick={() => {
            if (confirm('Delete ALL progress on this device? This cannot be undone.')) resetProgress()
          }}
          type="button"
        >
          Reset progress
        </button>
      </section>
    </div>
  )
}
