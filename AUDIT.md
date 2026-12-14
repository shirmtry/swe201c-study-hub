# SWE201c Study Hub — AUDIT

Updated: 2026-12-04 22:05 (Asia/Bangkok)
Scope: Session 1 audit plus P0 hotfixes (offline desktop, search/filter, content
review flags, local API hardening, rebuild and smoke test).
Project: `C:\Users\dinht\Desktop\my-vibe-project\SWE201c`
Source archive: `C:\Users\dinht\Desktop\my-vibe-project\SWE201c-source` (read only; untouched)

## 0. Executive summary

- Question bank: **284 unique records** — **243 verified**, **41 uncertain**,
  0 duplicate IDs, 0 duplicate normalized question texts, 0 missing
  source/explanation fields.
- Solved-exam library: **12 files / 255 questions** (5 FE = 222, 7 PE = 33),
  schema validation clean.
- P0 fixes completed:
  1. Removed all runtime CDN dependencies (Tailwind, ViewerJS, Mermaid).
  2. Fixed search/filter state reset that made the search box unusable.
  3. Reclassified 12 fragmentary questions from `verified` to `uncertain`.
  4. Removed wildcard CORS from the loopback API.
  5. Removed the legacy duplicate Electron entry point.
- Rebuilt the Windows installer and portable executable; the unpacked build was
  driven with Playwright Electron, including an offline run with **0 external
  requests**, Mermaid SVG rendering, and bookmark persistence after relaunch.
- Production `https://swe201c.vercel.app` returned **HTTP 200** at audit start.
  This audit build has not been redeployed.

## 1. Bảng audit tổng hợp

| Hạng mục | Hiện trạng | Vấn đề | Mức độ | Hướng sửa |
|---|---|---|---|---|
| Question Bank | 284 records; 243 verified / 41 uncertain; 0 duplicate IDs | 12 fragmentary items were previously treated as verified | High | Reclassified to `uncertain` in a curation layer; kept for reading, excluded from scoring |
| Answer Quality | Schema and option-reference validation pass | 2 cross-paper answer conflicts remain documented as low confidence | Medium | Keep official/independent evidence, retain `parseWarning`; do not auto-merge |
| PE Solutions | 7 sets / 33 essay questions; steps, final answer, Mermaid and key points present | All are medium/low confidence because no official PE answer key exists | Low | Keep confidence labels; add official keys only if a verified source appears |
| FE Content | 5 sets / 222 questions | FE SU22 missing 6 pages; FE SU21 has 28 of 50 readable questions; some OCR is noisy | Medium | Keep short sets, never pad; verify against original scans |
| UI/UX | Vietnamese UI; responsive; nav, viewer, bookmarks, exam | Search input cleared after the first character; filters reset their UI state; topic practice link did not apply a topic | High | Added persistent filter state and focus restoration; added clear-filters path; topic link now sets the filter |
| Desktop EXE | Installer + portable rebuilt; Electron 39.8.10 | No custom icon; unsigned binaries; `alwaysOnTop: true` | Medium | Add icon/signing later; decide whether always-on-top is intentional |
| Storage | localStorage progress, bookmarks, exam history; backup/restore | Persistence verified only with a temporary Electron profile | Low | Keep; test additional upgrade paths later |
| Security | contextIsolation, sandbox, no Node integration, minimal preload, local origin | Wildcard CORS on loopback API | High | Removed CORS; same-origin only; CSP tightened to `script-src 'self'` |
| Testing | 26 unit/integration, 8 E2E, packaged Electron smoke | Production and installer re-install not covered in this session | Medium | Add CI smoke for packaged app; re-install before release |
| Deployment | Production currently reachable | Current fixes are local/uncommitted and not deployed | Medium | Review, commit, deploy in Session 5 after content/UI work |

## 2. Findings chi tiết (file:line)

| ID | Severity | Location | Finding | Status | Fix / evidence |
|---|---|---|---|---|---|
| A-01 | Critical | `index.html:10-12`, `app.js:581`, `scripts/build.js:10-15`, `server.js:127`, `package.json:35` | Core UI loaded Tailwind, ViewerJS, and Mermaid from CDNs. Offline/desktop diagrams failed; the answer overlay lost its layout. | Fixed | Vendored `vendor/mermaid.min.js`, `viewer.min.js`, `viewer.min.css`; CSP now `script-src 'self'`; build/server/package include `vendor/`. Offline run made 0 external requests. |
| A-02 | High | `app.js:103-140`, `app.js:795-811` | Every search keystroke re-rendered the page and cleared the input; filter selects snapped back to “all”, so multiple filters could not be combined. | Fixed | `questionFilters` state, rendered `value`/`selected` attributes, focus/selection restoration, `clear-filters` empty state. |
| A-03 | High | `data/imported-questions.js:53`, `:620`, `:5625`, `:6308`; `data/questions.js:54-80` | Fragmentary extracts such as `feedback.`, `parameter information`, and one-option questions were marked `verified` and could enter exams. | Fixed | 12 IDs reclassified to `uncertain` with `reviewReason`; `src-0021` cleaned of `32. B 33.`; verified questions now require at least 2 options in tests. |
| A-04 | High | `server.js:121` (pre-fix), `tests/server.test.js:21-25` | Loopback API used wildcard CORS, allowing any visited web page to attempt cross-origin calls with the user’s local API key. | Fixed | Removed `cors` middleware and dependency; test asserts no `access-control-allow-origin`. |
| A-05 | Medium | `app.js:83`, `app.js:728` | “Luyện chủ đề này” navigated to the question page without applying the selected topic. | Fixed | Link carries `data-practice-topic`; click sets filters before navigation. |
| A-06 | Medium | `package.json:20`; removed `electron/main.cjs` | Two Electron entry points existed; `main.cjs` loaded `file://` and was dead code. | Fixed | Removed legacy file; packaged entry is `electron/main.js`. |
| A-07 | Medium | `README.md:82`, `PROGRESS.md:95`, `REPORT.md:249`, `TEST_REPORT.md:9` | Reports still said 255 verified / 29 uncertain and 24 unit / 6 E2E tests. | Fixed | Updated current reports to 243 / 41, 26 unit, 8 E2E, and new artifact hashes. |
| A-08 | Low | `styles.css:5` | `.section-heading` used invalid `align:end`. | Fixed | Replaced with `align-items:flex-end` and a gap. |
| A-09 | Medium | `package.json:23`, `:59`, `:62` | Product is still “SWE201c Study Hub”, not “SWE201c Study Hub Pro”; artifact names remain `SWE201c-Setup.exe` / `SWE201c-Portable.exe`. | Open | Session 4 naming/polish decision; renaming affects shortcuts and release links. |
| A-10 | Low | `electron/main.js:39` | Window is `alwaysOnTop: true`, which is unusual for a study app. | Open | Confirm whether the overlay workflow requires it; otherwise default false. |
| A-11 | Low | Build output | Binaries are unsigned; default Electron icon is used. | Open | Add signing certificate and icon before a public release. |
| A-12 | Medium | `data/solved-exams/*.json` | Two answer conflicts remain: HCM Q38 vs Spring 2022 MC Q33; SU21 Q43 vs SU22 Q23. | Open, documented | Both sides already have `confidence: low` and `parseWarning`; do not auto-fix without the original paper. |
| A-13 | Medium | `REPORT.md` source inventory | FE SU22 missing Q11, Q15, Q29, Q34, Q37, Q47; FE SU21 has 28 readable questions; many image/PDF questions are not OCR-transcribed. | Open | Preserve short sets; add pages only from verified source. |
| A-14 | Low | `PROGRESS.md` deployment section | The deployed site still points to commit `8c150ca`; this audit build is not deployed. | Open | Deploy after review in Session 5 and verify `/vendor/*` + search/filter behavior. |

## 3. Checklist theo prompt (11 mục)

| Checklist | Kết quả | Bằng chứng |
|---|---|---|
| Nội dung Anh/Việt render trùng | Không phát hiện | UI Vietnamese; English technical terms and original questions retained; no duplicate bilingual blocks found in `app.js` templates. |
| Hai phiên bản UI cùng lúc | Đã xử lý | Legacy `electron/main.cjs` removed; one entry point remains. |
| Function/event handler khai báo lặp | Không phát hiện sau khi sửa | Function inventory in `app.js`; dead `nav.classToggle` fallback removed; duplicate state paths consolidated into `applyFilters`. |
| Câu hỏi bị cắt/sai thứ tự | Có, đã xử lý một phần | 12 fragmentary verified items reclassified; FE missing pages and noisy OCR remain documented. |
| Đáp án gắn nhầm câu | Không phát hiện lỗi schema | 0 invalid answer IDs; 0 verified questions without answers; 2 cross-paper conflicts kept low confidence. |
| Duplicate questions không nhận diện | Đã kiểm tra | 0 duplicate normalized texts in the 284-item bank; solved-exam duplicates are documented per paper. |
| Câu thiếu dữ liệu nhưng đánh dấu HIGH | Có, đã sửa | 12 items moved to `uncertain`; new test requires ≥2 options for verified items. |
| FE/PE lọc nhầm | Không phát hiện | 5 FE + 7 PE entries; E2E checks both card types and PE study-only controls. |
| Lời giải quá dài/lan man/thiếu ý | Chưa đánh giá thẩm mỹ đầy đủ | All 33 PE answers have steps, final answer, key points, and Mermaid; no empty/short final answer; human pedagogical review remains for Session 2. |
| Nút bấm không tác dụng | Có, đã sửa | Search/filter/clear/topic-practice buttons now work; E2E covers nav, bookmark, exam, solved-exam, filters. |
| Desktop vs web hiển thị khác nhau | Đã kiểm tra | Same frontend; packaged Electron smoke loaded 12 cards and rendered Mermaid; no CDN difference remains. |

## 4. Verification evidence

| Check | Command / method | Result |
|---|---|---|
| Unit/integration | `npm test` | 26 passed, 0 failed |
| Data/schema | `npm run validate` | 284 bank questions + 12 solved exams (255 questions), 0 errors |
| E2E | `npm run test:e2e` | 8 passed, 0 failed |
| Web build | `npm run build:web` | Passed; `dist/vendor/` contains Mermaid/ViewerJS |
| Electron build | `npm run build` | Passed; NSIS + portable x64 produced |
| Packaged app | Playwright Electron on `release/win-unpacked/SWE201c Study Hub.exe` | Window loaded; `window.sweDesktop.platform = electron`; 12 library cards; 5 PE questions; Mermaid SVG; 0 page errors |
| Offline packaged run | Playwright route abort for every non-`127.0.0.1:3000` request | **0 external requests** |
| Persistence | Bookmark → close → relaunch with same profile | Bookmark unchanged; button showed “Đã đánh dấu” |
| Production | `curl -I https://swe201c.vercel.app` | HTTP/1.1 200 OK (previous deploy `8c150ca`) |

Artifacts:

- Installer `release/SWE201c-Setup.exe` — 108,800,089 bytes — SHA-256 `26526C9C9D3985DD8B5D9094F3DCDFF57A1A2A22E3CE1A2567521689E4D95C40`
- Portable `release/SWE201c-Portable.exe` — 100,455,427 bytes — SHA-256 `851F91F3BD30789F6F981C97275D8E72137D0EFA51BB46BD0DF08C300CC92F56`

## 5. Data/backup and constraints

- Backed up `data/` to `data.backup.20261204-215716/` before changing
  `data/questions.js`.
- `SWE201c-source` was not modified.
- No question was deleted; fragmentary items were only moved to `uncertain`.
- No fake dashboard/test/history data was created.
- The AgentRouter vision path was not called; the vision limitation remains and
  confidence labels reflect OCR-derived extraction.

## 6. Next session

1. Session 2: manually verify the 41 uncertain items against the original DOCX/
   scans; resolve the two cross-paper conflicts if the official paper is found.
2. Session 3: redesign dashboard/library/viewer/history/review screens; add
   explicit Review Center filters (low confidence, unstudied, bookmarked).
3. Session 4: decide “Pro” naming, add an app icon, revisit `alwaysOnTop`, and
   re-test installer/portable.
4. Session 5: commit intended files only, deploy, and verify production
   `/vendor/*`, search/filter persistence, and offline desktop assets.

See `PROGRESS.md` for the handoff entry.
