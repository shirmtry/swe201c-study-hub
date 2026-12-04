import { mkdir, copyFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "dist");
await mkdir(out, { recursive: true });
for (const file of ["index.html", "styles.css", "app.js", "vercel.json"]) {
  await copyFile(path.join(root, file), path.join(out, file));
}
await mkdir(path.join(out, "data"), { recursive: true });
await copyFile(path.join(root, "data", "questions.js"), path.join(out, "data", "questions.js"));
await copyFile(path.join(root, "data", "imported-questions.js"), path.join(out, "data", "imported-questions.js"));
await copyFile(path.join(root, "data", "logic.js"), path.join(out, "data", "logic.js"));
try {
  await copyFile(path.join(root, "data", "index.json"), path.join(out, "data", "index.json"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const solvedSource = path.join(root, "data", "solved-exams");
try {
  const solvedFiles = await readdir(solvedSource, { withFileTypes: true });
  const solvedOutput = path.join(out, "data", "solved-exams");
  await mkdir(solvedOutput, { recursive: true });
  for (const file of solvedFiles) {
    if (file.isFile() && path.extname(file.name).toLowerCase() === ".json") {
      await copyFile(path.join(solvedSource, file.name), path.join(solvedOutput, file.name));
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const imageDirectory = path.join(out, "images");
await mkdir(imageDirectory, { recursive: true });
for (const filename of await readdir(root)) {
  if (path.extname(filename).toLowerCase() === ".webp") {
    await copyFile(path.join(root, filename), path.join(imageDirectory, filename));
  }
}
console.log("Static production build created at dist/");
