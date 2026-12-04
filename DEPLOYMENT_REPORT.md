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

1. Staged only the intended files; `.env` and `SWE201c-source` were excluded.
2. Committed as `8c150ca` and pushed to the `platform` remote. `origin`
   rejected the push with HTTP 403 (no permission on `minhmchn/SWE201c`).
3. Ran `npx vercel --prod --yes`; deployment
   `dpl_FkpbMVDArh9PNWU3dp1iayEBaJYe` is READY and aliased to
   https://swe201c.vercel.app.
4. Verified the public site without login: home, `data/index.json`, an FE exam
   JSON, and a PE exam JSON returned 200; the library showed 12 cards; an FE
   set rendered 50 questions with explanations hidden by default; a PE set
   rendered 5 questions with collapsed sections and no timer.
5. `/api/images` returns the static HTML shell, confirming there is no
   serverless API function in production.
