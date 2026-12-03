# SWE201c Desktop Security Report

## Electron configuration
- Context isolation enabled
- Node integration disabled
- Renderer sandbox enabled
- Minimal preload API only
- External HTTPS links delegated to the system browser
- Navigation is restricted from opening unintended remote pages
- No credentials or API keys are bundled
- Study content is bundled locally

## Local data
Progress uses Electron profile localStorage. It is not transmitted to a server. Backup JSON contains progress only.
