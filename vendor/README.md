# Vendored assets

These files are copied from the installed npm packages so the web app and the
offline Electron build never need a CDN at runtime.

| File | Package | Version | License |
|---|---|---|---|
| `mermaid.min.js` | `mermaid` | 11.17.2 | MIT |
| `viewer.min.js`, `viewer.min.css` | `viewerjs` | 1.11.0 | MIT |

Regenerate after upgrading the dev dependencies:

```powershell
npm install
Copy-Item node_modules/mermaid/dist/mermaid.min.js vendor/mermaid.min.js -Force
Copy-Item node_modules/viewerjs/dist/viewer.min.js vendor/viewer.min.js -Force
Copy-Item node_modules/viewerjs/dist/viewer.min.css vendor/viewer.min.css -Force
```
