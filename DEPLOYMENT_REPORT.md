# Deployment Report

Updated: 2026-12-04

## Existing production site

- URL: https://swe201c.vercel.app
- The homepage is publicly reachable without Vercel authentication.
- Vercel CLI is authenticated as the existing project owner.

## This pass

- Static build command: `npm run build:web`.
- Output directory: `dist/`.
- `vercel.json` contains only the static build/output configuration. There are
  no API rewrites or serverless functions, and `api/` was removed.
- Production therefore serves static JSON with no API-key dependency. The
  AgentRouter vision feature is hidden/disabled outside the local Electron app.
- All five FE and seven PE sets are included in `data/index.json` and copied to
  `dist/data/solved-exams/`.
- Redistribution rights were confirmed by the user. The public source
  repository has no license metadata, so this confirmation is the basis for
  publication.

## Deployment steps

1. Stage only the intended files; never stage `.env` or `SWE201c-source`.
2. Commit and push to the configured remotes.
3. Run `npx vercel --prod --yes`.
4. Verify the public site opens without login and test sample FE and PE pages.
