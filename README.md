# SWE201c Study Hub

A responsive, local-first study and examination platform based on the public [SWE201c repository](https://github.com/minhmchn/SWE201c).

## Features
- Interactive single-answer and multiple-answer question bank
- Immediate explanations and source references
- Topic and difficulty filtering plus search, with persistent filter state
- Bookmarks and incorrect-answer review
- Configurable timed exams with randomized questions
- Automatic scoring and performance by topic
- LocalStorage progress persistence
- Responsive desktop and mobile interface
- Fully offline UI assets vendored under `vendor/` (no CDN for core)
- Automated question validation
- Vietnamese UI with FE and PE solved-exam library
- PE study mode with collapsed solution steps, final answers, and Mermaid diagrams
- "Điểm cần nhớ" quick-review page
- Desktop-only AI Vision page for local image analysis

## Technology
- Semantic HTML
- Modern CSS
- Vanilla JavaScript ES modules
- Node.js local server and static build scripts
- Node.js test runner
- Vercel static deployment
- Local Mermaid and ViewerJS assets for offline use

## Local development — Windows PowerShell
```powershell
cd C:\Users\dinht\Desktop\my-vibe-project\SWE201c
npm install
Copy-Item .env.example .env
npm start
```

Open http://localhost:3000.

## Desktop app
The desktop build can use `CODEX_GATEWAY_API_KEY` from the Windows user
environment for the optional image analyzer. For a packaged executable, set the
environment variable or place a local `.env` beside the `.exe`. Build the
Windows installer and portable executable with `npm run build`; artifacts are
written to `release/`.
Shortcuts: `Ctrl+Shift+H` hides/shows the window and `Ctrl+Shift+A` analyzes the
selected image.

## Batch solve and answer library
The library already contains the extracted FE and PE sets. To reprocess source
files locally with the optional solver, configure `CODEX_GATEWAY_API_KEY` and
run `node scripts/auto-solve.js` (or `npm run auto-solve`). Results are stored
under `data/solved-exams/` and indexed by `data/index.json`; `--force`
reprocesses unchanged files. The scanner supports `.webp`, `.txt`, `.md`, and
`.docx`, while omitting generated folders and internal engineering/audit
reports. Each API request is rate-spaced by two seconds, and a failed file does
not prevent later files from being processed.

## Build and test
```powershell
npm run validate
npm test
npm run build:web
npm run test:e2e
```

The production files are written to `dist/`.

To preview the production build locally after building:

```powershell
npm run build:web
npm run preview
```

Open http://127.0.0.1:4173.

## Environment
The local study features work without credentials. The optional desktop AI
Vision page uses `CODEX_GATEWAY_API_KEY`; the web production build does not use
any API key.

## Deployment
Vercel serves only the static build. There is no `/api` function and no API-key
dependency in production:

```powershell
npm run build:web
npx vercel --prod --yes
```

## Content status
The question bank contains 284 records: 243 verified source-derived questions
and 41 uncertain items excluded from automatic scoring. The solved-exam library
contains 5 FE papers (222 questions) and 7 PE study sets (33 questions). Source
papers with missing pages or fragmented OCR are stored as short sets with
`parseWarning`; they are never padded.

## Source
- Original: https://github.com/minhmchn/SWE201c
- Platform repository: https://github.com/shirmtry/swe201c-study-hub
- Live platform: https://swe201c.vercel.app
- Local platform: C:\Users\dinht\Desktop\my-vibe-project\SWE201c

## Limitations
- Progress is stored only in the current browser
- No account synchronization
- Executables are unsigned
- Some source scans are incomplete; those sets are short and flagged in `REPORT.md`