# SWE201c Project File Inventory

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Application
- `index.html`, `styles.css`, `app.js`: static web and desktop frontend
- `data/questions.js`: 284 curated questions after dedupe and review flags
  (243 verified, 41 uncertain)
- `data/imported-questions.js`: 244 additional source-derived questions
- `data/logic.js`: answer checking, exam generation, scoring, backup validation
- `server.js`: local HTTP server and loopback-only image API
- `vendor/`: local Mermaid and ViewerJS assets used offline

## Desktop
- `electron/main.js`: Electron process, local server, secure window settings
- `electron/preload.cjs`: minimal isolated preload API
- `package.json`: Electron and Windows packaging configuration

## Testing and build
- `scripts/validate-questions.js`
- `scripts/import-source-questions.py`
- `scripts/build.js`
- `tests/questions.test.js`
- `tests/server.test.js`
- `tests/solved-exams.test.js`
- `tests/e2e/platform.spec.js`
- `playwright.config.js`

## Source material
- `SWE201c.txt`, `SWE201c.docx`, `SWE201c Summary.pdf`
- Exam and practice PDF/DOCX/PPTX files
- 254 JPG, 56 PNG, and 14 local WEBP images
- Multiple historical exam folders

## Reports
The project root and `docs/` directory contain course, testing, deployment,
security, and delivery reports. `AUDIT.md` is the current audit entry point.
