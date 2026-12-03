# SWE201c Project File Inventory

## Application
- index.html, styles.css, app.js: static web and desktop frontend
- data/questions.js: current 40 curated source-derived questions
- data/imported-questions.js: 244 additional source-derived questions
- data/logic.js: answer checking, exam generation, scoring, backup validation
- server.js: local HTTP server

## Desktop
- electron/main.cjs: Electron process and secure window configuration
- electron/preload.cjs: minimal isolated preload API
- package.json: Electron and Windows packaging configuration

## Testing and build
- scripts/validate-questions.js
- scripts/import-source-questions.py
- scripts/build.js
- tests/questions.test.js
- tests/e2e/platform.spec.js
- playwright.config.js

## Source material
- SWE201c.txt, SWE201c.docx, SWE201c Summary.pdf
- Exam and practice PDF/DOCX/PPTX files
- 254 JPG, 56 PNG, and 14 local WEBP images
- Multiple historical exam folders

## Reports
The project root and docs/ directory contain course, testing, deployment, security, and delivery reports.
