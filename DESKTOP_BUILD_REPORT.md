# SWE201c Desktop Build Report

Updated: 2026-12-04 22:05 (Asia/Bangkok)

## Package
- Framework: Electron 39.8.10
- Builder: electron-builder 26.18.0
- Architecture: Windows x64
- Desktop application name: SWE201c Study Hub
- Code signing: Not configured
- Runtime entry point: `electron/main.js`
- Legacy duplicate entry point removed: `electron/main.cjs`

## Artifacts (rebuilt after the offline-asset fix)
- Installer: `release/SWE201c-Setup.exe`
  - Size: 108800089 bytes (103.8 MB)
  - SHA-256: 26526C9C9D3985DD8B5D9094F3DCDFF57A1A2A22E3CE1A2567521689E4D95C40
- Portable: `release/SWE201c-Portable.exe`
  - Size: 100455427 bytes (95.8 MB)
  - SHA-256: 851F91F3BD30789F6F981C97275D8E72137D0EFA51BB46BD0DF08C300CC92F56
- Unpacked app: `release/win-unpacked/`

## Offline assets
- Mermaid and ViewerJS are vendored under `vendor/`; the frontend no longer
  loads `cdn.tailwindcss.com`, `cdnjs.cloudflare.com`, or `cdn.jsdelivr.net`.
- `scripts/build.js` copies `vendor/` into `dist/`.
- `server.js` serves `/vendor` and `package.json` packages `vendor/**/*`.
- The packaged app was verified with all non-local HTTP requests blocked: zero
  external requests were made.

## Warnings
The executables are unsigned. Windows SmartScreen may warn until a trusted
publisher signs the package. The build also reports the default Electron icon
and duplicate transitive dependency references.
