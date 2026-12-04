# Test Report

Updated: 2026-12-04

## Results

- `npm run build`: passed; Electron installer and portable targets produced.
- `npm run build:web`: passed; static production files generated in `dist/`.
- `npm test`: 24 passed, 0 failed.
- `npm run validate`: 284 bank questions and 12 solved exams (255 questions)
  validated, 0 errors.
- `npm run test:e2e`: 6 passed, 0 failed.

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

## Build warnings

Electron Builder reported missing package description/author, default icon,
unsigned binaries, and duplicate dependency references. The build still
completed successfully.

## Limits

- No request was sent to AgentRouter; API key validity and model-specific
  content blocking were not tested.
- Some source scans are incomplete. Those FE/PE sets are short and flagged with
  `parseWarning`; they are not padded.
- Production was verified after deployment: 12 library cards, a 50-question FE
  render, a 5-question PE render, hidden explanations by default, collapsed PE
  sections, and no exam timer.
