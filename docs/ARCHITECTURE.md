# SWE201c Study Hub Architecture

## Web and desktop shell
The web and desktop products share index.html, styles.css, app.js, data/questions.js, imported questions, and scoring logic.

## Data flow
- Questions are imported from a documented source-derived JS module.
- The UI filters and selects questions in browser memory.
- Answer scoring uses exact selected-option and correct-answer set comparisons.
- Progress is stored in browser/Electron localStorage.
- Backups are exported and imported as versioned JSON.

## Desktop
Electron loads the local index.html. A context-isolated preload exposes no Node.js access to the renderer. External links open through the system browser.

## Scoring policy
Single-answer questions require exactly one correct selected option. Multiple-answer questions require exact set equality; partial selections and extra selections receive zero marks.
