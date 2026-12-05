import { mkdir, copyFile, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, "dist");
await mkdir(out, { recursive: true });
for (const file of ["index.html", "styles.css", "app.js", "vercel.json"]) {
  await copyFile(path.join(root, file), path.join(out, file));
}
const vendorSource = path.join(root, "vendor");
try {
  const vendorOutput = path.join(out, "vendor");
  await mkdir(vendorOutput, { recursive: true });
  for (const file of await readdir(vendorSource, { withFileTypes: true })) {
    if (file.isFile()) await copyFile(path.join(vendorSource, file.name), path.join(vendorOutput, file.name));
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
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
const examsSource = path.join(root, "data", "exams");
let exams = [];
try {
  exams = await readdir(examsSource, { withFileTypes: true });
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (exams.length) {
  const examsOutput = path.join(out, "data", "exams");
  await mkdir(examsOutput, { recursive: true });
  for (const file of exams) {
    if (!file.isFile() || path.extname(file.name).toLowerCase() !== ".json") continue;
    const examPath = path.join(examsSource, file.name);
    const exam = JSON.parse(await readFile(examPath, "utf8"));
    await copyFile(examPath, path.join(examsOutput, file.name));
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(exam.examId) ||
        typeof exam.sourceDirectory !== "string" || !Array.isArray(exam.sourceFiles)) {
      throw new Error(`Exam source metadata is invalid: ${file.name}`);
    }
    const sourceDirectory = path.resolve(root, exam.sourceDirectory);
    const relativeDirectory = path.relative(root, sourceDirectory);
    if (relativeDirectory.startsWith("..") || path.isAbsolute(relativeDirectory)) {
      throw new Error(`Exam source directory escapes workspace: ${file.name}`);
    }
    const imagesOutput = path.join(out, "exam-sources", exam.examId);
    const availableFiles = new Set(await readdir(sourceDirectory));
    for (const sourceFile of exam.sourceFiles) {
      if (typeof sourceFile !== "string" || path.basename(sourceFile) !== sourceFile ||
          !/\.(png|jpe?g|webp)$/i.test(sourceFile)) continue;
      if (!availableFiles.has(sourceFile)) throw new Error(`Missing exam source image: ${sourceFile}`);
      const sourceImage = path.join(sourceDirectory, sourceFile);
      await mkdir(imagesOutput, { recursive: true });
      await copyFile(sourceImage, path.join(imagesOutput, sourceFile));
    }
  }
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
