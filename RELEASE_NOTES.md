# SWE201c Study Hub v1.0.0

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Downloads
- SWE201c-Setup.exe
- SWE201c-Portable.exe

## Features
- 243 verified source-derived questions
- 41 uncertain-answer items clearly separated and excluded from scoring
- Offline question bank, solved-exam library, and examination
- Fully local UI assets: no CDN dependency for Tailwind, ViewerJS, or Mermaid
- Topic filtering and search with persistent filter state
- Bookmarks and incorrect-answer review
- Local progress and examination history
- Progress backup and restore
- 12 solved exams (5 FE + 7 PE) with study-only PE solutions

## Audit build notes
- Rebuilt installer and portable executable after vendoring offline assets.
- Removed the legacy duplicate `electron/main.cjs` entry point.
- Removed wildcard CORS from the loopback API.
- Reclassified 12 fragmentary bank questions as uncertain.

## Installation
Run the setup executable and follow the NSIS prompts. Alternatively, launch the
portable executable without installation.

## Known limitations
- Executables are unsigned.
- Exam images and PDF-only questions remain outside the verified bank until OCR
  transcription and answer-key verification are complete.
- Some FE/PE sets are short because source pages are missing; they are flagged,
  not padded.
