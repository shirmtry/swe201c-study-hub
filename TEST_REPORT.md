# SWE201c Test Report

## Executed
- JavaScript syntax checks: `node --check app.js`, `node --check data/questions.js`
- Question validation: `npm run validate`
- Unit tests: `npm test`
- Production build: `npm run build`
- Local HTTP smoke test: homepage requested on port 4173

## Results
- Syntax checks: passed
- Question validation: 40 questions, 0 errors
- Unit tests: 5 passed, 0 failed
- Production build: passed
- Local HTTP: status 200

## Tests added
- Unique question IDs
- Correct-answer IDs exist
- Single-answer cardinality
- Multiple-answer cardinality
- Source references and explanations

## Known limitations
- No automated browser/DOM suite was available
- Mobile layout is responsive but was not visually captured by browser automation
- Image-only exam questions are not automatically OCR-tested
