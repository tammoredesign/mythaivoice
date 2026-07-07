# MyThaiVoice 🕹️🎙️

Speak Thai, get scripts. A personal voice-to-script arcade — press the big
yellow button, ramble in Thai, and turn it into a tidy TikTok script in Thai
**and** English. Built for Tam; everything stays on your device.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Chrome is the home browser (live Thai captions use Chrome's Web Speech API).

## Set up the brains (OPTIONS screen)

- **Anthropic API key** — powers MAKE SCRIPT (Claude cleans your ramble into
  Thai + English scripts). Keys are stored in this browser's localStorage
  only and are sent nowhere except api.anthropic.com.
- **OpenAI API key (optional)** — unlocks Whisper transcription: sharper Thai
  than live captions, runs after you stop. Old notes keep their audio, so you
  can re-transcribe them the day you add a key.

## Put it on your phone

The mic only works over HTTPS, so the phone needs a real URL (localhost is
desktop-only). Any free static host works:

```bash
npm run build      # outputs dist/
```

- **Netlify:** drag the `dist/` folder onto https://app.netlify.com/drop — done.
- **GitHub Pages / Vercel:** point them at the repo, build command
  `npm run build`, output `dist/`.

Open the URL on your phone in Chrome → share menu → **Add to Home Screen**.
It installs as a PWA (works offline for reading notes; paste your keys once
on the phone too — they're per-device).

## Design system

The whole look lives in **`src/styles/tokens.css`** — palette, both
typefaces, spacing, the pixel unit, motion. It's the draft "Maze" skin
(Pac-Man palette used functionally: yellow = action, pink = Thai,
cyan = English). Restyle the entire app by editing that one file;
`src/styles/base.css` holds the pixel primitives (panel, arcade button,
scanlines).

## Screenshot harness

```bash
node shot.mjs /notes notes --seed          # desktop, with demo notes
node shot.mjs / record-m --seed --mobile   # 390×844
node shot.mjs / live --rec                 # drives a real recording (fake mic)
node shot.mjs / flow --flow                # full record→stop→note journey
```

Shots land in `./shots/`.

## How it's wired

- `src/lib/recorder.ts` — MediaRecorder + AnalyserNode (feeds the pixel EQ)
- `src/lib/stt/webspeech.ts` — live th-TH captions (free, Chrome)
- `src/lib/stt/whisper.ts` — Whisper upgrade path
- `src/lib/ai.ts` — Claude call, browser-direct with CORS header
- `src/lib/db.ts` — IndexedDB: notes + audio blobs, no backend
- Word counts use `Intl.Segmenter('th')` — real Thai segmentation,
  and yes, your SCORE is total words spoken.
