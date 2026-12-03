import { mkdir, copyFile, rm } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "dist");
await rm(out, { recursive: true, force: true });
await mkdir(out);
for (const file of ["index.html", "styles.css", "app.js", "vercel.json"]) {
  await copyFile(path.join(root, file), path.join(out, file));
}
await mkdir(path.join(out, "data"), { recursive: true });
await copyFile(path.join(root, "data", "questions.js"), path.join(out, "data", "questions.js"));
await copyFile(path.join(root, "data", "imported-questions.js"), path.join(out, "data", "imported-questions.js"));
await copyFile(path.join(root, "data", "logic.js"), path.join(out, "data", "logic.js"));
console.log("Static production build created at dist/");
