# SWE201c Test Report

## Executed
- JavaScript syntax checks: `node --check app.js`, `node --check data/questions.js`
- Question validation: `npm run validate`
- Unit tests: `npm test`
- Production build: `npm run build`
- Local HTTP smoke test: homepage requested on port 4173
- Playwright end-to-end smoke tests

## Results
- Syntax checks: passed
- Question validation: 284 questions, 0 errors
- Unit tests: 9 passed, 0 failed
- End-to-end tests: 3 passed, 0 failed
- Production build: passed
- Local HTTP: status 200

## Tests added
- Unique question IDs
- Correct-answer IDs exist
- Single-answer cardinality
- Multiple-answer cardinality
- Source references and explanations

## Known limitations
- Mobile layout was not visually captured in a physical-device matrix
- Image-only exam questions are not automatically OCR-tested
