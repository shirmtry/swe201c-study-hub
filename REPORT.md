# Implementation and Data Report

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Current result

- Production URL: https://swe201c.vercel.app
- The existing production homepage is publicly reachable without Vercel login.
- Steps 1-4 (input support, source inventory, FE extraction) are complete.
  Five FE exam sets (222 questions) and seven PE study sets (33 questions) are
  now in `data/solved-exams/` and listed in `data/index.json`.
- Step 5 (FE/PE viewer, default-hidden explanations, Vietnamese UI, and the
  "Điểm cần nhớ" page) is complete. Steps 6-7 (checks, commit, deploy) are
  complete; the production site was verified after deployment.
- The `SWE201c-source` archive was read only; no source file was modified or
  deleted.
- Audit 2026-12-04: 12 fragmentary verified items were moved to uncertain; the bank is now 243 verified / 41 uncertain. Search/filter state, offline vendor assets, and loopback CORS were fixed. This audit build is local only and has not been redeployed.
- The web production build serves static JSON only. The AgentRouter image
  analyzer is hidden/disabled outside the local Electron app, and `api/` is no
  longer deployed to Vercel.

## Step 1: image input support

`codex debug models` reports `input_modalities: ["text", "image"]` for both
candidate models, so neither model is blocked from reading exam scans:

| Model | Image input | Result |
|---|---|---|
| `gpt-6.2-sol` | `["text", "image"]` | Supported |
| `deepseek-v4.1-flash` | `["text", "image"]` | Supported |

The AgentRouter gateway still returned HTTP 401, so no vision request was sent.
The sample extraction therefore used the archive OCR text layer, the answer
letters encoded in the source image filenames, and cross-checks against the
284-question bank.

## Step 2: source groups

Type was classified from the actual exam content, not only from the folder
name or the archive inventory metadata. The automatic classifier in
`scripts/auto-solve.js` is a useful starting point, but it mislabels three
groups (rows 11, 13, and 15 below); those exceptions were inspected manually.

| # | Folder / group | Files (images) | Type | Basis and notes |
|---:|---|---:|---|---|
| 1 | `9-pe-swe201c` | 1 (0) | PE | PDF practical exam. |
| 2 | `Các dạng đề PE/Final` | 2 (2) | PE | Scenario plus essay questions: functional requirements, user stories, model choice. |
| 3 | `Các dạng đề PE/Final Fall 2021` | 3 (3) | PE | Essay/practical paper. |
| 4 | `Các dạng đề PE/Final Fall Retake 2021` | 5 (5) | PE | Essay/practical paper. |
| 5 | `Các dạng đề PE/Final SU22` | 5 (4) | PE | Essay/practical paper plus document. |
| 6 | `Các dạng đề PE/Final Summer 2021` | 7 (6) | PE | Essay/practical paper plus document. |
| 7 | `FE SP22 HCM` | 50 (50) | FE | 50 multiple-choice images; 49 answers encoded in filenames; Q1 has no letter. Selected for Step 3. |
| 8 | `FE SP22 HoaLac` | 50 (50) | FE | 50 multiple-choice images; 33 answers encoded in filenames, 17 need solving. |
| 9 | `FE SU22` | 44 (44) | FE | 50-question multiple-choice paper; pages for Q11, Q15, Q29, Q34, Q37, Q47 are missing. 33 answers encoded in filenames. |
| 10 | `Final Multiple Choice Summer 2021` | 44 (44) | FE | 44 images of a 50-question multiple-choice paper; 6 pages have no readable number, so up to 12 question numbers are unaccounted for. Page order must be verified. |
| 11 | `Final Retake Summer 2021` | 5 (4) | PE | **Reclassified.** Content is the Online Booking Tool essay paper (6 functional requirements, 2 user stories, model choice, story map) plus a student answer document. The archive inventory calls it FE multiple choice, but the content is PE. |
| 12 | `Final Spring 2022 Multiple Choice` | 50 (50) | FE | 50 multiple-choice images. OCR page numbers are noisy (`95/50`, `96/50`, `99/50`, duplicate `29`), so image-to-question mapping needs verification. |
| 13 | `Final Spring 2022 Theory 12h50` | 1 (0) | Unknown | Only `Question.docx`, containing prose answers to a MamaSpa theory scenario. No question paper is present. Likely a PE/theory answer script; it cannot be treated as an FE multiple-choice set. |
| 14 | `Final SU22 HL` | 44 (44) | FE | Same 44 pages and content as `FE SU22`; missing Q11, Q15, Q29, Q34, Q37, Q47 and no filename answer letters. Treat as a duplicate copy of the same paper. |
| 15 | `introduction-to-software-engineering-practice-fe-exam` | 1 (0) | PE | **Reclassified.** The 6-page PDF is the Online Booking Tool essay/practical exam with model-choice and story-map questions and sample answers, not multiple choice. The archive inventory calls it FE multiple choice, but the content is PE. |
| 16 | `PE SU22 HL` | 4 (4) | PE | BabySitter essay exam: methodology, functional requirements, user stories, story map, Lean, testing. |
| 17 | `PE_SWE201C_ NGUYENDINHMINH_HE151002` | 1 (0) | PE | Document practical exam. |
| 18 | `SWE201c_PE_PaperNo1_DE150233` | 1 (0) | PE | Document practical exam. |

Summary:

- FE multiple-choice groups: 6 (`FE SP22 HCM`, `FE SP22 HoaLac`, `FE SU22`,
  `Final Multiple Choice Summer 2021`, `Final Spring 2022 Multiple Choice`,
  `Final SU22 HL`).
- PE/practical groups: 11.
- Unknown: 1 (`Final Spring 2022 Theory 12h50`).
- Duplicate sets: `FE SU22` and `Final SU22 HL` are the same paper (`FE SU22`
  carries the answer letters). `pe-online-booking` combines
  `introduction-to-software-engineering-practice-fe-exam`,
  `Final Retake Summer 2021`, and `9-pe-swe201c`, which share the Online
  Booking Tool scenario. `pe-babysitter` combines the three BabySitter files,
  and `pe-mentcare` absorbs the DE150233 answer script.
- Image counts are not question counts. The incomplete sets are recorded above;
  they must not be padded to 50 questions.

## Step 3: FE SP22 HCM sample extraction (approved first sample)

- Exam id: `fe-sp22-hcm`.
- Data file: `data/solved-exams/fe-sp22-hcm.json`.
- Questions extracted: **50 / 50**.
- Image count: 50. Every image is one multiple-choice question.
- Answer source: 49 official filename letters (for example `10A.jpg` means
  question 10 answer A). Q1 has no letter; its stem is identical to Q11, whose
  filename key is `11C`, so Q1 uses C.
- Extraction method: OCR text layer in
  `SWE201c-source/data/raw/FE SP22 HCM/` plus filename answer keys.
- Solve passes:
  1. Independent solve from the OCR text.
  2. Cross-check against the filename key and the 284-question bank.
  3. Bank/slide reasoning for conflicts. Conflicts that remain are marked
     `confidence: "low"`.
- Official filename keys were kept when independent reasoning disagreed; the
  disagreement is documented per question and in `warnings`.
- Topics represented: Object-Oriented Paradigm, Modularity, Architecture,
  Scrum & XP, Requirements, Agile, Testing, Design Patterns & Principles,
  Lean & Kanban, WRSPM, Software Process Models, Deployment.
- The viewer integration (Practice, Mock Exam, Review, explanation toggle) for
  FE sets was still pending when this sample was approved; Step 5 replaces the
  PE-only filter with the FE/PE split described below.

### Low-confidence questions in this sample

| Question | Answer | Reason |
|---:|---|---|
| Q13 | A | Option D is truncated in the scan/OCR. The readable text is kept and the question is marked low confidence for text completeness; the answer key `13A` is clear. |
| Q20 | B | OCR captured only options A and B. Options C/D may exist but were unreadable. The answer key `20B` is clear, but the rendered question is incomplete. |
| Q38 | D | Filename key `38D` conflicts with independent reasoning, which favors A (documentation is produced in each phase). The official key D is kept, confidence is low. |
| Q40 | A | The question says "Select the false statements" (plural), but the filename key records only A. B is also false according to bank items `src-0027`/`src-0028`. The official key A is kept, confidence is low. |

### Parse warnings

- Q13: option D truncated; only the readable part is kept.
- Q20: options C/D not readable; only A/B are stored.
- Q38: question wording is garbled by OCR; the official key is kept but the
  answer is low confidence.
- Q40: possible multiple-answer wording versus a single-answer filename key.

### Data schema and validation

`scripts/solved-exam-schema.js` validates the richer solved-exam schema
required for FE/PE sets, including:

- exam metadata (`exam_id`, `exam_type`, `source`, `question_count`,
  extraction method, answer key, solve passes, warnings);
- unique question ids and numbers, `question`/`text`, options with matching
  A/B/C letters, single/multiple answer counts, `answerSource`, `confidence`,
  `topic`;
- Vietnamese explanation fields `whyCorrect`, `whyOthersWrong` (one entry per
  wrong option), `keyConcept`, `memoryTip`;
- duplicate-group metadata, `relatedBankIds` that must exist in the 284-item
  bank, and `parseWarning`;
- `data/index.json` entries must match the referenced exam file and every
  solved-exam JSON file must be listed in the index.

`npm run validate` now checks both the question bank and all solved exams.
`tests/solved-exams.test.js` covers the real sample plus invalid fixtures.

## Step 4: remaining FE multiple-choice extraction

Five FE sets are now in `data/solved-exams/` and `data/index.json`. Every set
was solved independently and cross-checked against the 284-question bank; the
official filename answer key is authoritative on disagreement and any
unresolved item is marked `confidence: "low"` with a `parseWarning`.

| Exam id | Source group | Questions | Answer source | Notes |
|---|---|---:|---|---|
| `fe-sp22-hcm` | `FE SP22 HCM` | 50 | 49 filename keys; Q1 inferred from duplicate Q11 | Approved sample; low Q13, Q20, Q38, Q40. |
| `fe-sp22-hoalac` | `FE SP22 HoaLac` | 50 | 33 filename keys + independent/Bank solve | Low Q9; medium Q4, Q15. |
| `fe-su22` | `FE SU22` | 44 | 33 filename keys + independent/Bank solve | Missing Q11, Q15, Q29, Q34, Q37, Q47 (no source pages); low Q1, Q23; medium Q3, Q7, Q45. Not padded. |
| `fe-sp22-multiple-choice` | `Final Spring 2022 Multiple Choice` | 50 | No filename keys; independent + bank solve | Duplicates flagged (Q15=Q8, Q43=Q27, Q42=Q38, Q47=Q1, Q14=HCM Q40/SU22 Q1). Low Q14, Q33. |
| `fe-su21-multiple-choice` | `Final Multiple Choice Summer 2021` | 28 | No filename keys; independent + bank solve | 22 of 50 questions are blank/unreadable in the archive OCR; low Q11, Q43; medium Q10, Q17, Q20, Q33. Not padded. |

### `Final Spring 2022 Multiple Choice` (`fe-sp22-multiple-choice`)

- 50 readable multiple-choice questions, one per numbered `1.PNG`-`50.PNG`.
- The OCR "Multiple choices X/50" labels are sometimes wrong, so questions are
  mapped by file index; the repeated questions are intentional in the source.
- No answer letters are stored in the filenames, so all answers were solved
  independently and checked against the bank. Bank hits include Q3=`src-0095`,
  Q4=`src-0080`, Q24=`src-0058`, Q30=`src-0012`, Q37=`src-0022`, Q40=`src-0060`,
  Q49=`src-0037`, Q50=`swe-037`.
- Duplicate metadata: Q8=Q15 (`xp-feedback-overload`), Q27=Q43
  (`responsibilities-strongly-related`), Q38=Q42 (`ood-implements-requirements`),
  Q1=Q47 (`lean-remove-waste`), and Q14 duplicates HCM Q40 / SU22 Q1
  (`design-false-statements`).
- Low confidence:
  - Q14 - wording is "Select the false statements" (plural), but the official
    key on the duplicate HCM paper records only A; B is also arguably false.
  - Q33 - the HCM duplicate Q38 official key is D, but independent reasoning
    favors A (documentation produced in each phase).

### `Final Multiple Choice Summer 2021` (`fe-su21-multiple-choice`)

- The archive is badly incomplete: 21 of the 45 screenshots are blank, only
  contain the header, or have no readable question, and there are no filename
  answer letters. Only the readable, numbered questions are stored; the set is
  deliberately short (28 questions) rather than padded.
- Missing/unreadable question numbers: 1, 2, 3, 4, 6, 9, 13, 23, 26, 28, 29,
  32, 38, 39, 40, 44, 45, 46, 47, 48, 49, 50.
- Low confidence Q11 (only one readable non-functional option) and Q43
  (percentages unreadable; answer from bank `src-0018`). Medium confidence
  Q10, Q17, Q20 and Q33 where the OCR stem/options or bank evidence is partial.

### Duplicate: `Final SU22 HL` = `FE SU22`

`Final SU22 HL` is the same 44-page paper as `FE SU22` (identical OCR, same
missing Q11, Q15, Q29, Q34, Q37, Q47, and no filename answer letters). It is
**not** created as a separate exam file; it is documented as a duplicate of
`fe-su22`. No question was double-counted.

## Step 5: PE study sets and viewer

Seven PE study sets were extracted. PE sets are study-only: no timer, no answer
input, no score submission, and every solution section is a collapsed
`<details>` element that opens on demand. Each question has a scenario, essay
prompt, step-by-step solution, final answer, Mermaid diagram, `keyPoints`,
`commonMistakes`, answer source, confidence, and duplicate metadata.

| Exam id | Source group(s) | Questions | Notes |
|---|---|---:|---|
| `pe-course-registration` | `Các dạng đề PE/Final` | 4 | Wylie College course registration; all sections solved. |
| `pe-campus-automation` | `Các dạng đề PE/Final Fall 2021` | 9 | Ronald University campus automation. |
| `pe-campus-retake-automation` | `Các dạng đề PE/Final Fall Retake 2021` | 3 | Separate retake variant; OCR is heavily fragmented, so all 3 questions are low confidence with `parseWarning`. |
| `pe-babysitter` | `Các dạng đề PE/Final SU22`, `PE SU22 HL`, `PE_SWE201C_ NGUYENDINHMINH_HE151002` | 5 | Same BabySitter paper in three folders. |
| `pe-mentcare` | `Các dạng đề PE/Final Summer 2021`, `SWE201c_PE_PaperNo1_DE150233` | 4 | The DE150233 file is a student answer script for the same Mentcare paper. |
| `pe-online-booking` | `Final Retake Summer 2021`, `9-pe-swe201c`, `introduction-to-software-engineering-practice-fe-exam` | 4 | Same Online Booking Tool scenario in three folders. |
| `pe-mamaspa-theory` | `Final Spring 2022 Theory 12h50` | 4 | Answer script without the original question paper; every question is low confidence with `parseWarning`. |

PE duplicate handling:

- `Final SU22 HL` (FE) is not a separate file; it is the same paper as `FE SU22`.
- `PE SU22 HL` and `PE_SWE201C_ NGUYENDINHMINH_HE151002` are duplicates of the
  `pe-babysitter` set.
- `SWE201c_PE_PaperNo1_DE150233` is a duplicate of `pe-mentcare`.
- `Final Retake Summer 2021`, `9-pe-swe201c`, and
  `introduction-to-software-engineering-practice-fe-exam` are duplicates of the
  `pe-online-booking` set.
- `Final Fall Retake 2021` is a distinct Ronald University variant, not a
  duplicate of `Final Fall 2021`. Only readable fragments were kept; the set is
  intentionally short and every item is marked low confidence.

Step 5 viewer work:

- The solved-exam library now lists both FE and PE sets and renders each type
  with the appropriate layout.
- Explanations are hidden by default, toggled by the user, persisted in
  `localStorage`, and unavailable during a Mock Exam attempt because the exam
  page never renders explanations.
- The whole UI copy is Vietnamese while questions, options, and technical terms
  remain in the original English.
- Added the "Điểm cần nhớ" page with per-topic key points and an exam tip.
- Mermaid diagrams load lazily from jsDelivr and render only when their
  collapsed section is opened. If the CDN is unavailable, the diagram source
  remains readable as text.
- The AgentRouter vision route is hidden from the web navigation and shows a
  static "not available on the web" page. `vercel.json` no longer defines API
  rewrites/functions and `api/index.js` was removed, so production has no
  serverless API-key dependency.

## Question bank and exam sets

| Measure | Current value |
|---|---:|
| Unique questions in the application bank | 284 |
| Verified answers in the bank | 243 |
| Low-confidence / uncertain bank answers | 41 |
| Separated FE exam sets | 5 |
| Separated PE study sets | 7 |
| Questions in separated exam sets | 255 (222 FE + 33 PE) |
| Duplicate question IDs in the bank | 0 |

`data/index.json` lists all five FE sets and all seven PE sets. The `fe-su22`
set is 44 questions because six source pages are missing; the Summer 2021
multiple-choice set is 28 questions because the archive OCR is badly incomplete
(both are documented under Step 4). `pe-campus-retake-automation` has 3
questions and `pe-mamaspa-theory` has 4 because their source OCR/answer scripts
are incomplete; neither was padded.

## Low-confidence questions in the 284-item bank

These bank IDs still need manual verification. The list is unchanged in this
pass; the Step 3 sample did not resolve them.

`src-0001`, `src-0013`, `src-0108`, `src-0109`, `src-0117`, `src-0118`,
`src-0119`, `src-0121`, `src-0124`, `src-0131`, `src-0136`, `src-0142`,
`src-0145`, `src-0146`, `src-0151`, `src-0152`, `src-0154`, `src-0155`,
`src-0165`, `src-0166`, `src-0170`, `src-0171`, `src-0175`, `src-0176`,
`src-0177`, `src-0179`, `src-0180`, `src-0185`, `src-0202`.

## AgentRouter diagnosis

- The local desktop solver reads `CODEX_GATEWAY_API_KEY` from the Windows user
  environment, the same variable Codex uses. The web production build does not
  call AgentRouter at all and has no API-key dependency.
- The latest harmless smoke request returned HTTP 401
  (`unauthorized client detected` / `UNAUTHENTICATED`). No exam content was
  sent. Per the agreed rule, extraction stopped using AgentRouter and no more
  than the allowed retry was attempted.
- `AGENT_ROUTER_API_KEY` was removed from `.env` and `.env.example`. The token
  was never printed, logged, committed, or stored in project configuration. If
  a token was exposed in an earlier CLI error, revoke and rotate it before the
  next inference attempt.
- OCR extraction and filename answer keys remain the working fallback for all
  extracted groups.

## Validation and build status

| Check | Result |
|---|---|
| `npm run validate` | `284 questions: 0 errors`; `12 solved exams (255 questions): 0 errors` |
| `npm test` | 26 passed, 0 failed |
| `npm run build:web` | Passed; static `dist/` created with all 12 solved-exam files |
| `npm run build` | Passed (Electron NSIS + portable artifacts) |
| `npm run test:e2e` | 8 passed, 0 failed |

## Tested user flows

- Practice: answer checking, bookmarking, and "Điểm cần nhớ" navigation.
- Explanations: hidden by default; show/hide works in practice and in the
  solved-exam library; the state persists in `localStorage`.
- Review: incorrect answers can be retried; a correct retry removes the item.
- Mock exam: submit a 10-question attempt and verify percentage, correct,
  incorrect, and total-question metrics. Explanation controls are not rendered
  during the attempt.
- Solved-exam library: lists both FE and PE sets; FE shows answer highlighting,
  PE shows the scenario and collapsed solution sections; no timer or submit
  button appears.
- Web vision route: hidden from the nav and shows a static unavailable page
  instead of calling an API.

## Deployment status

- Deployed to production with `npx vercel --prod --yes`; the alias
  https://swe201c.vercel.app is live.
- `vercel.json` is a static build configuration only; no API rewrites or
  serverless functions are configured, and `api/` was removed.
- Production verification: home, `data/index.json`, an FE exam JSON, a PE exam
  JSON, 12 library cards, a 50-question FE render, and a 5-question PE render
  all returned expected content. The PE sections were collapsed and no exam
  timer was present.
- The `platform` remote accepted the commit. The `origin` remote rejected the
  push with HTTP 403 because the authenticated GitHub account lacks permission
  on `minhmchn/SWE201c`.
- The source repository is public but has no license metadata. The user
  confirmed ownership or redistribution permission for the materials.

## Next step

Keep the 41 low-confidence bank items and the flagged short sets under manual
review. Any future re-extraction should update `REPORT.md` and rerun the full
validation suite.
