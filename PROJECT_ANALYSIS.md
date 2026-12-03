# SWE201c Repository Analysis

## Repository Architecture
The upstream repository is a document and exam-archive collection. It contains Markdown/text course notes, DOCX/PPTX/PDF documents, and 300+ JPG/PNG/WEBP exam screenshots. There is no existing application framework or source-code implementation.

## File Inventory
- Root course documents: SWE201c.txt, SWE201c.docx, SWE201c Summary.pdf, practice PDFs
- Solution documents: Solution PE.docx, HE151002_SWE201c/HE151002...docx
- Exam archives: SP22, SU22, SU21, Fall 2021, retake, practice, final, and process-model folders
- Exam images: 254 JPG and 56 PNG files, plus newer WEBP files added locally
- Added platform files: static HTML/CSS/JavaScript, question data, validation, tests, build script, and reports

## Objectives
Teach software engineering process models, requirements, architecture, modularity, deployment, testing, and software quality concepts through structured study and practice.

## Topic Inventory
Development models, requirements engineering, WRSPM, software architecture, subsystems and modules, cohesion, coupling, design, deployment and rollback, cutover strategies, testing, oracles, faults/errors/failures, black-box testing, incremental and adaptive models, Unified Process, and Spiral Model.

## Exercises and Exams
The repository contains multiple-choice exam images and DOCX/PDF theory/practice documents. The primary DOCX question extract is identifiable and answer-bearing. Image-only questions were inventoried but not transcribed automatically.

## Existing Implementations
No existing web application or executable solution. Notes and exam-answer material exist only as documents/images.

## Missing Implementations
- No searchable digital question bank
- No progress persistence
- No exam timer or scorer
- No responsive study interface
- No automated question validation

## Dependencies
The new site has no runtime dependencies. Node.js is used only for the development server, build script, validation, and tests.

## Technical Risks
OCR is needed to add image-only questions. Official answer keys must not be inferred for unreadable images. A static site has no server-side authentication or cross-device synchronization.

## Execution Roadmap
1. Preserve upstream and local exam files
2. Extract verified text
3. Create structured question data
4. Build responsive study and exam interface
5. Validate and test
6. Deploy and document
