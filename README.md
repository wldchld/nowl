# Nowl

*No hearts, no energy, just learning.*

A small learning app that runs entirely in the browser. No accounts, no server, no limits:
progress lives in your browser's localStorage and moves between devices with a link, a QR code or a file.

There are three courses: **Spanish (Latin American), beginner** and **Guitar theory** (note names, the
fretboard, intervals, scales, chords and keys, for players who read tabs) and **Game dev basics**
(programming, the game loop, maths, design and a first look at Unreal, for total beginners). Lessons are split into short parts
(about two minutes each), every lesson is open from the start, and spaced repetition brings
back what you are about to forget.

## Features

- Lesson parts with recognition, building, typing, matching and speaking exercises
- Accents are ignored when you answer; the correct spelling is always shown afterwards
- Listening exercises can be switched off (or skipped on the spot) and become text questions
- Text-to-speech for pronunciation, speech recognition for speaking (Web Speech API; Chrome, Edge, Safari)
- Progress transfer without a login: QR code, share link, copy/paste or file. Merges, never overwrites

## Develop

```sh
npm install
npm run dev     # local dev server
npm test        # logic self-tests
npm run build   # production build into dist/
```

Lessons are plain data in `src/courses/`. Card courses are built with the helpers in
`src/courses/cards.ts` (guitar extras in `src/courses/guitar/author.ts`); note names and chord spellings are computed, not typed. A phrase is `['spanish', 'english']`; use `a|b` in the
Spanish for alternative accepted answers. Phrase ids come from the Spanish text, so renaming a
phrase resets its progress.

## Deploy

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).
In the repository settings, set **Pages → Source** to **GitHub Actions** once.
