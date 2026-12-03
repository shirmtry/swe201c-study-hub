# SWE201c Desktop Test Report

## Launch tests
- Electron development process: launched successfully
- Unpacked executable: remained running during 8-second smoke check
- Portable executable: remained running during 8-second smoke check
- Silent installer: exit code 0
- Installed executable: remained running during 8-second smoke check

## Offline coverage
The desktop bundle includes the frontend and question data. Core quizzes, explanations, bookmarking, and exams do not call Vercel or an external API.

## Storage and backup
Progress uses Electron profile localStorage. Backup export and JSON restore are implemented in the shared dashboard.
