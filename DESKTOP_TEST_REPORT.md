# SWE201c Desktop Test Report

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Packaged application verification
- Tested executable: `release/win-unpacked/SWE201c Study Hub.exe`
- Driver: Playwright Electron, isolated user-data profile
- Window loaded and title was `SWE201c Study Hub`.
- `window.sweDesktop.platform` returned `electron`, confirming the preload
  allowlist is active.
- Solved-exam library loaded 12 cards; PE BabySitter opened with 5 questions.
- Mermaid rendered to SVG from the local `/vendor/mermaid.min.js` asset.
- All non-local HTTP requests were blocked during the run: **0 external
  requests** and **0 page errors**.
- Bookmark state was written to localStorage, then read back unchanged after
  closing and relaunching the application with the same profile.

## Build artifacts
- Installer and portable executables were produced successfully. See
  `DESKTOP_BUILD_REPORT.md` for sizes and SHA-256 hashes.
- The installer was not re-installed in this audit session; the unpacked build
  was exercised directly.

## Offline coverage
The desktop bundle contains the frontend, data, Mermaid, and ViewerJS. Core
quizzes, explanations, bookmarks, solved exams, and exams do not call Vercel or
an external API.

## Storage and backup
Progress uses Electron profile localStorage. Backup export and JSON restore
remain part of the shared dashboard.
