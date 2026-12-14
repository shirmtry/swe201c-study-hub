# SWE201c E2E Test Report

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Environment
- Browser: Playwright Chromium
- Base URL: http://127.0.0.1:3000
- Tests: 8

## Results
- Home, course materials, question bank, memory notes, and dashboard: Passed
- Answer checking and bookmark operation: Passed
- Explanations hidden by default and review retry: Passed
- Timed exam start and submission: Passed
- Web build hides the AgentRouter image analyzer: Passed
- Solved-exam library lists FE and PE sets; PE sections stay collapsed: Passed
- Core pages make no external requests and render Mermaid from local vendor:
  Passed
- Question search and filters keep state and can be cleared: Passed

No unexpected browser console errors were observed in the audited flows.
