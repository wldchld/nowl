import { judge } from '../src/lib/text'
import { hash32, encodeProgress, decodeProgress, toFrames, makeAssembler, SINGLE_MAX, makeLink } from '../src/lib/sync'
import { today, progress, recordItems } from '../src/lib/state'
import { courses } from '../src/courses'
import { buildPart, clozeEx, mc, textOnly, needsAudio, type Ex } from '../src/lib/session'
import { partsOf, partDone, lessonStatus } from '../src/lib/course'
import { SHAPES, noteAt, spell } from '../src/courses/guitar/theory'
;(globalThis as any).location = { origin: 'https://example.github.io', pathname: '/nowl/' }
const c = courses[0]
const all = c.units.flatMap((u) => u.lessons)
const ls = all.filter((l) => !l.reading)
const reads = all.filter((l) => l.reading)
const out: string[] = []
const t = (n: string, ok: boolean) => out.push((ok ? 'PASS ' : 'FAIL ') + n)

t('accents ignored', judge('como estas', ['¿cómo estás?']) === 'ok')
t('hablo vs habla rejected', judge('habla espanol', ['hablo español']) === 'no')
t('swapped letters = typo', judge('restuarante', ['restaurante']) === 'typo')

// parts
const sizes = ls.flatMap((l) => partsOf(l).map((p) => p.length))
t('every lesson splits into 2-3 parts, parts have 2-4 phrases', ls.every((l) => { const p = partsOf(l); return p.length >= 2 && p.length <= 3 && p.every((x) => x.length >= 2 && x.length <= 4) }))
t('parts cover every phrase exactly once', ls.every((l) => partsOf(l).flat().map((i) => i.id).join() === l.items.map((i) => i.id).join()))
out.push('part sizes min/max: ' + Math.min(...sizes) + '/' + Math.max(...sizes))
const lens: number[] = []
for (const l of ls) for (const p of partsOf(l)) lens.push(buildPart(c, p, true).queue.length)
out.push('steps per part (min/avg/max): ' + Math.min(...lens) + '/' + (lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1) + '/' + Math.max(...lens))

// progress derives completion
const l0 = ls[0], [p0, p1] = partsOf(l0)
t('fresh: no part done', !partDone(c.id, p0) && lessonStatus(c, l0).done === 0)
recordItems(c.id, {}, p0.map((i) => i.id))
t('after finishing part 1: part 1 done, lesson not', partDone(c.id, p0) && !partDone(c.id, p1) && lessonStatus(c, l0).done === 1 && !lessonStatus(c, l0).complete)
recordItems(c.id, {}, ls[0].items.map((i) => i.id))
t('after all phrases: lesson complete', lessonStatus(c, l0).complete)

// sync
const T = today()
const p = { items: { 'spanish/hola': { s: 3, t: T - 2 }, 'spanish/gracias': { s: 6, t: T - 40 } } }
const d: any = decodeProgress(encodeProgress(p), courses)
t('sync: strength+date', d.items['spanish/hola'].s === 3 && d.items['spanish/hola'].t === T - 2)
t('sync: old review capped at 31 days', d.items['spanish/gracias'].s === 6 && d.items['spanish/gracias'].t === T - 31)
t('sync: garbage rejected', decodeProgress('abc', courses) === null)
const mk = (n: number) => { const o: any = { items: {} }; let k = 0; for (const l of ls) for (const i of l.items) if (k++ < n) o.items['spanish/' + i.id] = { s: 2, t: T }; return o }
const full = encodeProgress(mk(1e9))
const total = ls.reduce((n, l) => n + l.items.length, 0)
t('sync: full roundtrip (' + total + ' phrases)', Object.keys((decodeProgress(full, courses) as any).items).length === total)
for (const n of [232, 1000, 3000, 10000]) { const len = 6 + n * 4; const code = Math.ceil(len * 4 / 3); out.push(`${n} phrases -> code ${code} chars, ${code + 60 <= SINGLE_MAX ? '1 QR' : Math.ceil(code / 800) + ' QR frames'}`) }
// frames: out of order + duplicates + a repeated pass
const fr = toFrames(full), asm = makeAssembler()
let res: any
for (const f of [...fr].reverse().concat(fr)) { res = asm(f); if (res.kind === 'code') break }
t('frames: reassemble out of order (' + fr.length + ' frames)', res.kind === 'code' && res.code === full)
t('single link qr form accepted', (makeAssembler()(makeLink(full)) as any).code === full)

// listening -> text
const it = ls[0].items[0]
t('audio mc -> text', !needsAudio(textOnly(mc(c, it, 'audio', 'en'))) && !needsAudio(textOnly(mc(c, it, 'audio', 'es'))))
let leaks = 0
for (const l of ls) for (const p of partsOf(l)) for (const e of buildPart(c, p, true).queue) if (needsAudio(textOnly(e as Ex))) leaks++
t('no audio exercise survives text mode', leaks === 0)
void progress
console.log(out.join('\n'))

// ---- content integrity ----
{
  const items = ls.flatMap((l) => l.items)
  const dup = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i)
  const ids = dup(items.map((i) => i.id)), lids = dup(ls.map((l) => l.id)), ens = dup(items.map((i) => i.en))
  console.log((ids.length ? 'FAIL' : 'PASS') + ' unique phrase ids' + (ids.length ? ': ' + ids.join(', ') : ''))
  console.log((lids.length ? 'FAIL' : 'PASS') + ' unique lesson ids' + (lids.length ? ': ' + lids.join(', ') : ''))
  console.log((ens.length ? 'FAIL' : 'PASS') + ' unique English meanings (keeps en->es prompts unambiguous)' + (ens.length ? ': ' + ens.join(' | ') : ''))
  { const hs = items.map((i) => hash32('spanish/' + i.id) & 0xffffff); const col = hs.length - new Set(hs).size; console.log((col ? 'FAIL' : 'PASS') + ' no 24-bit sync id collisions' + (col ? ': ' + col : '')) }
  {
    const bad: string[] = []
    for (const l of reads) for (const [i, qq] of l.reading!.qs.entries()) {
      const opts = [...qq.right, ...qq.wrong]
      if (!qq.right.length || qq.wrong.length < 2 || new Set(opts).size !== opts.length) bad.push(l.id + ' q' + (i + 1))
      if (qq.right.length === 1 && qq.right[0].length > 0 && opts.some((o) => o.length > 60)) bad.push(l.id + ' long option q' + (i + 1))
    }
    console.log((bad.length ? 'FAIL' : 'PASS') + ' reading questions well-formed' + (bad.length ? ': ' + bad.join(', ') : ''))
    const sentences = reads.map((l) => [l.id, l.reading!.es.split(/[.!?]+\s/).length] as const)
    console.log('readings: ' + reads.length + ' (sentences ' + sentences.map((x) => x[1]).join(',') + ')')
    const rk = reads.map((l) => hash32('spanish/read-' + l.id) & 0xffffff)
    const all24 = [...items.map((i) => hash32('spanish/' + i.id) & 0xffffff), ...rk]
    console.log((all24.length === new Set(all24).size ? 'PASS' : 'FAIL') + ' no sync id collisions incl. readings')
    const dr = decodeProgress(encodeProgress({ items: Object.fromEntries(reads.map((l) => ['spanish/read-' + l.id, { s: 2, t: T }])) }), courses) as any
    console.log((Object.keys(dr.items).length === reads.length ? 'PASS' : 'FAIL') + ' sync: reading completion roundtrips')
  }
  {
    const cl = items.filter((i) => i.cloze)
    const bad = cl.filter((i) => {
      const e = clozeEx(c, i, 'choose') as any
      return i.cloze!.before + i.cloze!.answer + i.cloze!.after !== i.es || !e.options.includes(i.cloze!.answer) || new Set(e.options).size !== e.options.length || e.options.length < 4
    })
    console.log((bad.length ? 'FAIL' : 'PASS') + ' verb drills well-formed (' + cl.length + ' gap sentences)' + (bad.length ? ': ' + bad.map((b) => b.id).join(', ') : ''))
  }
  console.log(`course: ${c.units.length} units, ${ls.length} lessons, ${items.length} phrases`)
}

// ---- guitar course ----
{
  const g = courses.find((x) => x.id === 'guitar')!
  const lessons = g.units.flatMap((u) => u.lessons)
  const items = lessons.flatMap((l) => l.items)
  const check = (n: string, bad: string[]) => console.log((bad.length ? 'FAIL ' : 'PASS ') + n + (bad.length ? ': ' + bad.join(', ') : ''))
  const sp = (r: string, s: keyof typeof SHAPES) => spell(r, SHAPES[s] as [number, number][]).join(' ')
  check('guitar: note positions', [noteAt(6, 3) === 'G', noteAt(5, 3) === 'C', noteAt(2, 1) === 'C', noteAt(4, 5) === 'G', noteAt(1, 12) === 'E'].flatMap((ok, i) => (ok ? [] : ['#' + i])))
  check('guitar: spelling', [
    sp('F', 'majorScale') === 'F G A B♭ C D E', sp('A', 'majorScale') === 'A B C♯ D E F♯ G♯', sp('E', 'minorScale') === 'E F♯ G A B C D',
    sp('D', 'dom7') === 'D F♯ A C', sp('B', 'dim') === 'B D F', sp('E', 'minorPent') === 'E G A B D',
  ].flatMap((ok, i) => (ok ? [] : ['#' + i])))
  for (const co of courses.filter((x) => x.id !== 'spanish')) {
    const cl = co.units.flatMap((u) => u.lessons)
    const its = cl.flatMap((l) => l.items)
    const ids = its.map((i) => i.id)
    check(co.id + ': unique ids', ids.filter((x, i) => ids.indexOf(x) !== i))
    check(co.id + ': lesson sizes', cl.filter((l) => l.items.length < 4 || l.items.length > 12).map((l) => l.id))
    check(co.id + ': choices well-formed', its.filter((i) => i.card!.kind === 'choice' && new Set([i.es, ...(i.card as any).wrong]).size !== (i.card as any).wrong.length + 1).map((i) => i.id))
    check(co.id + ': parts build', cl.filter((l) => partsOf(l).some((p) => buildPart(co, p, true).queue.some((e) => e.kind !== 'card' && e.kind !== 'intro'))).map((l) => l.id))
    console.log(`${co.id}: ${cl.length} lessons, ${its.length} cards`)
  }
  const hashes = courses.flatMap((co) => co.units.flatMap((u) => u.lessons).flatMap((l) => (l.reading ? ['read-' + l.id] : l.items.map((i) => i.id)).map((id) => hash32(co.id + '/' + id) & 0xffffff)))
  check('no sync id collisions across courses', hashes.length === new Set(hashes).size ? [] : ['collision'])
}
