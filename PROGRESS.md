# Project Progress

Updated: 2026-12-04

## Current status

- All readable FE and PE groups have been extracted into the study app.
- 5 FE sets (222 questions) and 7 PE study sets (33 questions) are listed in
  `data/index.json`; 12 solved-exam files contain 255 questions total.
- The viewer, Vietnamese UI, default-hidden explanations, PE study-only mode,
  and the "Điểm cần nhớ" page are complete.
- Production/Vercel is a static JSON deployment with no API-key dependency.
- Committed, pushed to the `platform` remote, deployed, and verified in
  production. The `origin` remote rejected the push with HTTP 403.

## Step 1: image support

- `codex debug models` reported image input support for both candidate models.
- The AgentRouter gateway still returned HTTP 401, so no vision request was
  sent. Extraction used the archive OCR text layer, filename answer keys, and
  bank cross-checks.
- `AGENT_ROUTER_API_KEY` was removed from `.env` and `.env.example`.

## Step 2: source inventory

- All 18 source groups were classified by actual content, not folder name.
- Duplicates were resolved without double-counting:
  - `Final SU22 HL` = `FE SU22`.
  - `PE SU22 HL` and `PE_SWE201C_ NGUYENDINHMINH_HE151002` = `pe-babysitter`.
  - `Final Retake Summer 2021`, `9-pe-swe201c`, and the practice FE-exam PDF =
    `pe-online-booking`.
  - `SWE201c_PE_PaperNo1_DE150233` = `pe-mentcare` answer script.
  - `Final Fall Retake 2021` is a distinct low-confidence variant of Ronald
    University, not a duplicate of `Final Fall 2021`.
- Full table and per-group warnings are in `REPORT.md`.

## Step 3: FE SP22 HCM sample

- `fe-sp22-hcm.json`: 50 questions, validated and approved.
- Official filename answer keys were authoritative; unresolved items are
  `confidence: "low"` with `parseWarning`.

## Step 4: remaining FE multiple-choice extraction

- `fe-sp22-hoalac`: 50 questions; low Q9; medium Q4, Q15.
- `fe-su22`: 44 questions; missing Q11, Q15, Q29, Q34, Q37, Q47, not padded;
  low Q1, Q23; medium Q3, Q7, Q45.
- `fe-sp22-multiple-choice`: 50 questions; low Q14, Q33; intentional duplicates
  Q8=Q15, Q27=Q43, Q38=Q42, Q1=Q47, Q14=HCM Q40/SU22 Q1.
- `fe-su21-multiple-choice`: 28 readable questions; 22 unreadable/missing
  numbers recorded; low Q11, Q43; medium Q10, Q17, Q20, Q33.
- `Final SU22 HL` is documented as a duplicate of `fe-su22` and has no separate
  file.

## Step 5: PE study sets and viewer

- Extended `scripts/solved-exam-schema.js` for PE exams: scenario,
  `type: "essay"`, solution steps/final answer, optional code/Mermaid,
  `keyPoints`, `commonMistakes`, and mandatory `parseWarning` for low
  confidence.
- Added 7 PE sets (33 questions):
  - `pe-course-registration` - 4 questions.
  - `pe-campus-automation` - 9 questions.
  - `pe-campus-retake-automation` - 3 questions, all low confidence because the
    OCR is heavily fragmented.
  - `pe-babysitter` - 5 questions.
  - `pe-mentcare` - 4 questions.
  - `pe-online-booking` - 4 questions.
  - `pe-mamaspa-theory` - 4 questions, all low confidence because only an
    answer script exists.
- Every PE question has a Mermaid diagram; no PE question needed code, so code
  fields are `null`.
- Updated `data/index.json` for all FE and PE files.
- Solved-exam library now lists both FE and PE sets, renders PE scenario and
  collapsed solution sections, and keeps PE study-only with no timer, answer
  input, or submission.
- Explanations now default to hidden, persist in `localStorage`, and are absent
  from Mock Exam attempts.
- Added the Vietnamese "Điểm cần nhớ" page and localized the visible UI.
- Hid the AgentRouter vision feature on the web and added a static unavailable
  page; `vercel.json` is static-only and `api/` was removed.

## Validation

| Check | Result |
|---|---|
| `npm test` | 24 passed, 0 failed |
| `npm run validate` | 284 bank questions + 12 solved exams (255 questions), 0 errors |
| `npm run build` | Passed (Electron NSIS + portable) |
| `npm run build:web` | Passed; static `dist/` includes all 12 solved-exam files |
| `npm run test:e2e` | 6 passed, 0 failed |

## Data status

- Application question bank: 284 unique items (255 verified, 29 uncertain).
- Solved-exam library: 5 FE sets + 7 PE study sets = 12 files, 255 questions.
- `data/index.json` lists every solved-exam file.
- The 29 low-confidence bank items remain listed in `REPORT.md` for manual
  verification; no source content was invented or padded.

## Deployment and Git status

- Existing public site: https://swe201c.vercel.app
- Vercel CLI and GitHub CLI are authenticated.
- Remotes:
  - `origin` = https://github.com/minhmchn/SWE201c.git (push denied: HTTP 403,
    authenticated account lacks permission)
  - `platform` = https://github.com/shirmtry/swe201c-study-hub.git (pushed)
- Production deployment:
  - Commit: `8c150ca` (`feat: add FE and PE solved-exam library with static deploy`)
  - Deploy: `npx vercel --prod --yes`
  - Vercel deployment: `dpl_FkpbMVDArh9PNWU3dp1iayEBaJYe`
  - Alias: https://swe201c.vercel.app
- Production smoke test passed: home, index, FE JSON, PE JSON, 12 library
  cards, 50 FE questions with hidden explanations by default, 5 PE questions
  with collapsed sections, and no exam timer.

## Next steps

1. Resolve GitHub permission for `minhmchn/SWE201c` if the `origin` remote must
   also receive this commit.
2. Keep the 29 low-confidence bank items and flagged short sets under manual
   review.
3. Rerun `npm test`, `npm run validate`, `npm run build`, `npm run build:web`,
   and `npm run test:e2e` after any future data or viewer change.
