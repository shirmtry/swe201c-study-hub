# AgentRouter Setup

## Production (Vercel)

- The web production build is static only. It serves the app shell and JSON
  files from `data/`.
- There is no `/api` serverless function and no API-key dependency.
- The image-analysis route is hidden from the web navigation. Opening
  `#vision` directly shows a static "not available on the web" page.
- Do not add any API-key environment variable to Vercel for this project.

## Local desktop app

The optional image analyzer is available only in the Electron desktop build.

1. Set `CODEX_GATEWAY_API_KEY` in the Windows user environment.
2. Run `npm run electron` for development, or `npm run build` to create the
   installer and portable executable.
3. If a packaged build needs a fallback, provide the key through the local
   environment beside the executable; never commit it.

## Troubleshooting

- HTTP 401 from the provider means the local key is invalid or unauthorized.
  Stop and report it; do not retry more than twice.
- The extraction pipeline does not depend on vision. It uses the archive OCR
  text layer, filename answer keys, and cross-checks against the question bank.
- If content is blocked, split the source into per-page or 10-question chunks
  and save each chunk before continuing.

## Security

- Never print, log, commit, or store the token in project files.
- `.env*` is ignored by Git and excluded from Vercel uploads.
- `.env.example` contains no key value.
