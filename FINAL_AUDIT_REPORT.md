# SWE201c — COMPLETE PROJECT DELIVERY REPORT

## 1. Project Overview
The project consists of a static web application, an Electron desktop application, and a source-derived question bank. The web and desktop products share the same frontend and scoring logic.

## 2. Original Source
https://github.com/minhmchn/SWE201c

## 3. Project Repository
https://github.com/shirmtry/swe201c-study-hub

## 4. Public Website
https://swe201c.vercel.app

## 5. Windows Installer
C:\Users\dinht\Desktop\my-vibe-project\SWE201c\release\SWE201c-Setup.exe

Size: 108800089 bytes

SHA-256: 26526C9C9D3985DD8B5D9094F3DCDFF57A1A2A22E3CE1A2567521689E4D95C40

## 6. Portable Application
C:\Users\dinht\Desktop\my-vibe-project\SWE201c\release\SWE201c-Portable.exe

Size: 100455427 bytes

SHA-256: 851F91F3BD30789F6F981C97275D8E72137D0EFA51BB46BD0DF08C300CC92F56

## 7. GitHub Release
https://github.com/shirmtry/swe201c-study-hub/releases/tag/v1.0.0

Attached assets: SWE201c-Setup.exe and SWE201c-Portable.exe.

## 8. Course Content
- Total question-bank records: 284
- Verified source-derived questions: 243
- Uncertain source-derived questions: 41
- Generated supplementary questions: 0
- Primary DOCX and TXT content processed
- Key supporting DOCX files processed
- 254 JPG and 56 PNG exam images not OCR-transcribed
- 14 local WEBP practice images not OCR-transcribed
- PDF-only materials partially inventoried and extracted

## 9. Platform Features
- Responsive study interface
- Search and topic filters
- Verification-status filtering
- Single-answer and exact-set multiple-answer scoring
- Random practice
- Timed exams
- Exam history and topic performance
- Bookmarks
- Incorrect-answer review
- Local progress
- Backup export and JSON restore
- Electron offline application

## 10. Testing
- Question validation: 284 questions, 0 errors
- Unit/integration tests: 26 passed
- Playwright end-to-end tests: 8 passed
- Production build: Passed
- Public website HTTP: 200
- Electron development launch: Passed
- Unpacked executable launch: Passed
- Portable executable launch: Passed
- Silent NSIS installer: exit code 0
- Installed executable launch: Passed
- Runtime dependency audit: 0 vulnerabilities

## 11. Documentation
PROJECT_ANALYSIS.md, PROJECT_FILE_INVENTORY.md, CONTENT_AUDIT.md, ANSWER_ACCURACY_REPORT.md, MISSING_QUESTIONS.md, QUESTION_BANK_REPORT.md, TEST_REPORT.md, E2E_TEST_REPORT.md, DEPLOYMENT_REPORT.md, DESKTOP_BUILD_REPORT.md, DESKTOP_TEST_REPORT.md, SECURITY_REPORT.md, RELEASE_NOTES.md, PROGRESS.md, and docs/ are maintained in the project.

## 12. Known Limitations
- No trusted code-signing certificate is configured.
- Windows SmartScreen may warn for unsigned binaries.
- Some image and PDF exam materials remain unprocessed.
- Uncertain questions are not scored.
- Progress is local to each browser or desktop profile.
- No physical-device visual matrix was completed.

## 13. Installation Instructions
Run `SWE201c-Setup.exe`, accept the prompts, and launch SWE201c Study Hub from the Start Menu or desktop. For portable use, run `SWE201c-Portable.exe`.

## 14. Local Development
```powershell
cd C:\Users\dinht\Desktop\my-vibe-project\SWE201c
npm install
npm run dev
npm run validate
npm test
npm run test:e2e
npm run build
npm run dist
```

## 15. Deployment and Release
- Public production: https://swe201c.vercel.app
- GitHub project: https://github.com/shirmtry/swe201c-study-hub
- GitHub Release: Pending upload

## 16. Completion Status
- Web application: COMPLETED
- Question-bank audit: COMPLETED
- Automated web tests: COMPLETED
- Public deployment: previous build verified; this audit build not yet redeployed
- Electron desktop application: COMPLETED
- Offline learning and persistence: COMPLETED
- Windows installer: COMPLETED
- Portable executable: COMPLETED
- Packaged launch tests: COMPLETED
- GitHub source synchronization: local changes not pushed in this audit
- GitHub Release: not re-verified in this audit

## 17. Audit update (2026-12-04 22:05)
- 12 fragmentary verified bank items were moved to uncertain; 243 verified / 41 uncertain.
- Search/filter state, offline CDN dependency, wildcard CORS, and the legacy Electron entry point were fixed.
- Installer and portable artifacts were rebuilt with local vendor assets.
- See AUDIT.md for the full finding table and evidence.
