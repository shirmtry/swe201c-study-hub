# Test Report

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Results

| Check | Result |
|---|---|
| `npm test` | 26 passed, 0 failed |
| `npm run validate` | 284 bank questions (243 verified / 41 uncertain) + 12 solved exams (255 questions), 0 errors |
| `npm run test:e2e` | 8 passed, 0 failed |
| `npm run build:web` | passed; `dist/` includes `vendor/` and all 12 solved exams |
| `npm run build` | passed; NSIS installer and portable x64 executables rebuilt |
| Packaged Electron smoke | passed: window, library, PE viewer, Mermaid, bookmark persistence |
| Packaged offline check | passed: 0 non-local requests, 0 page errors |

## Browser flows covered

- Vietnamese home, materials, question bank, "Điểm cần nhớ", and dashboard.
- Practice answer checking and bookmarking.
- Explanations hidden by default, show/hide toggle, and localStorage persistence.
- Incorrect-answer review and retry; corrected items leave the incorrect queue.
- Ten-question mock exam submission and score metrics.
- Solved-exam library lists both FE and PE sets.
- PE study mode shows the scenario and collapsed solution sections; it has no
  timer, answer input, or score-submission controls.
- Web build hides the AI Vision nav and shows a static unavailable page instead
  of calling AgentRouter.
- Search and filters retain their state while typing/changing selects and can be
  cleared from the empty state.
- Core pages make no external HTTP requests and Mermaid renders from
  `/vendor/mermaid.min.js`.

## Desktop verification

- Launch target: `release/win-unpacked/SWE201c Study Hub.exe`
- `window.sweDesktop.platform` was `electron`.
- 12 solved-exam cards loaded; PE BabySitter rendered 5 questions and a Mermaid
  SVG.
- Bookmark state survived closing and relaunching with the same profile.
- External routes were blocked during the run; no external request was made.
- Installer/portable artifacts were produced but were not re-installed in this
  audit session.

## Build warnings

Electron Builder reported missing package description/author, default icon,
unsigned binaries, and duplicate dependency references. The build still
completed successfully.

## Limits

- No request was sent to AgentRouter; API key validity and model-specific
  content blocking were not tested.
- 41 bank items remain uncertain and are excluded from scoring; 12 of them were
  reclassified in this audit because the source extraction was fragmentary.
- Some source scans are incomplete. Those FE/PE sets are short and flagged with
  `parseWarning`; they are not padded.
- Production was not redeployed from this audit build. The previously deployed
  site was reachable at the start of the audit.
