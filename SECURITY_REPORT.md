# SWE201c Desktop Security Report

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Electron configuration
- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- Minimal preload allowlist (`window.sweDesktop`): shortcut listener, minimize,
  close
- New windows are denied and HTTPS links are delegated to the system browser
- Navigation is restricted to the local application origin
- No credentials or API keys are bundled
- Study content and third-party visual assets are bundled locally

## Web hardening
- Content Security Policy is now `script-src 'self'`; no CDN scripts remain.
- Tailwind, ViewerJS, and Mermaid are served from the local `vendor/` folder.
- The local API no longer enables wildcard CORS. Browser cross-origin callers
  cannot read responses or complete a JSON preflight, which reduces the risk of
  a visited web page spending the local API key.
- The local server binds to `127.0.0.1` only.

## Residual risks
- A local process running on the same machine can still call the loopback API.
- Binaries are unsigned; Windows SmartScreen may warn.
- The optional image-analysis endpoint requires a user-provided gateway key and
  was not called in this audit.

## Local data
Progress uses Electron profile localStorage. It is not transmitted to a server.
Backup JSON contains progress only.
