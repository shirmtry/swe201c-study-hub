# SWE201c Content Audit

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Counts
- Total questions in data model: 284
- Verified source-derived questions: 243
- Uncertain source-derived questions: 41
- Independently generated supplementary questions: 0
- Curated questions carried from the initial implementation: 40
- Additional parsed source items: 244
- Solved-exam library: 12 files, 255 questions (5 FE + 7 PE)

## Reclassified in this audit
Twelve items were marked `verified` although only a fragment of the question
remained after extraction. They are kept for reading but moved to `uncertain`
and excluded from scoring/exams:

`src-0003`, `src-0019`, `src-0024`, `src-0040`, `src-0094`, `src-0099`,
`src-0120`, `src-0127`, `src-0130`, `src-0186`, `src-0189`, `src-0207`.

`src-0021` had the merged prefix `32. B 33.` removed; the remaining question and
answer are complete and stayed verified. The curation layer lives in
`data/questions.js` so the imported source file is unchanged.

## Documented conflicts (not auto-fixed)
- `fe-sp22-hcm` Q38 vs `fe-sp22-multiple-choice` Q33: conflicting official /
  independent answers; both remain `low` confidence with parse warnings.
- `fe-su21-multiple-choice` Q43 vs `fe-su22` Q23: requirements-stage timing
  options differ; both remain `low` confidence with parse warnings.
- FE SU22 is missing Q11, Q15, Q29, Q34, Q37, Q47 in the source archive.
- FE SU21 has 28 readable of 50 questions; missing pages were not padded.

## Verification
The parser imports answer letters found in the extracted DOCX text. Unclear or
malformed answer lines remain marked uncertain and are excluded from exams and
automatic scoring. Every question keeps its source and explanation.

## Not imported
- Exam screenshots without reliable OCR text
- PDF-only questions without verified extraction and answers
- Assignment prompts that are not multiple-choice questions
