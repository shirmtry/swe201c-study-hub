# SWE201c Study Hub

A responsive, local-first study and examination platform based on the public [SWE201c repository](https://github.com/minhmchn/SWE201c).

## Features
- Interactive single-answer and multiple-answer question bank
- Immediate explanations and source references
- Topic and difficulty filtering plus search
- Bookmarks and incorrect-answer review
- Configurable timed exams with randomized questions
- Automatic scoring and performance by topic
- LocalStorage progress persistence
- Responsive desktop and mobile interface
- Automated question validation

## Technology
- Semantic HTML
- Modern CSS
- Vanilla JavaScript ES modules
- Node.js local server and static build scripts
- Node.js test runner
- Vercel static deployment

## Local development — Windows PowerShell
```powershell
cd C:\Users\dinht\Desktop\my-vibe-project\SWE201c
npm run dev
```

Open http://localhost:4173.

## Build and test
```powershell
npm run validate
npm test
npm run build
```

The production files are written to `dist/`.

## Environment
No API keys or environment variables are required. See `.env.example`.

## Deployment
The `dist/` directory can be deployed to Vercel or another static host:

```powershell
vercel --prod
```

## Content status
Forty verified questions are included from the repository's extracted SWE201c course document. The repository also contains additional exam screenshots and documents. Image-only questions have not been OCR-transcribed in this phase without a validated transcription source.

## Source
- Original: https://github.com/minhmchn/SWE201c
- Platform repository: https://github.com/shirmtry/swe201c-study-hub
- Live platform: https://swe201c.vercel.app
- Local platform: C:\Users\dinht\Desktop\my-vibe-project\SWE201c

## Limitations
- Progress is stored only in the current browser
- No account synchronization
- Browser automation was unavailable during local verification
- OCR transcription is not included