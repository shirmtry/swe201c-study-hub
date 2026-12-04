import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { questions } from "../data/questions.js";
import { validateSolvedExam, validateSolvedExamIndex } from "./solved-exam-schema.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const solvedDir = path.join(dataDir, "solved-exams");
const indexPath = path.join(dataDir, "index.json");
const bankIds = new Set(questions.map(question => question.id));

let errors = 0;
function report(message) {
  errors += 1;
  console.error(message);
}

const seen = new Set();
for (const q of questions) {
  if (!q.id || seen.has(q.id)) report(`Invalid or duplicate id: ${q.id}`);
  seen.add(q.id);
  if (!q.topic || !q.question || !q.explanation) report(`${q.id}: missing required text`);
  if (!["single", "multiple"].includes(q.type)) report(`${q.id}: invalid type`);
  if (!q.options?.length) report(`${q.id}: missing options`);
  const optionIds = new Set(q.options.map(o => o.id));
  for (const o of q.options) if (!o.id || !o.text) report(`${q.id}: invalid option`);
  if (q.correctAnswers.length === 0 && q.verificationStatus === "verified") report(`${q.id}: missing answers`);
  if (q.correctAnswers.some(id => !optionIds.has(id))) report(`${q.id}: invalid correct answer id`);
  if (q.type === "single" && q.verificationStatus === "verified" && q.correctAnswers.length !== 1) report(`${q.id}: single answer has multiple answers`);
  if (typeof q.verified !== "boolean") report(`${q.id}: verification status missing`);
  if (!["verified", "uncertain", "unverified"].includes(q.verificationStatus)) report(`${q.id}: invalid verificationStatus`);
  if (!["source-derived", "generated"].includes(q.contentType)) report(`${q.id}: invalid contentType`);
}

const examFiles = existsSync(solvedDir)
  ? readdirSync(solvedDir).filter(file => file.endsWith(".json")).map(file => `solved-exams/${file}`)
  : [];
const examByFile = new Map();
const seenExamIds = new Set();
let solvedQuestionCount = 0;

for (const file of examFiles) {
  const fullPath = path.join(dataDir, file);
  let exam;
  try {
    exam = JSON.parse(readFileSync(fullPath, "utf8"));
  } catch (error) {
    report(`${file}: invalid JSON (${error.message})`);
    continue;
  }
  if (seenExamIds.has(exam.exam_id)) report(`${file}: duplicate exam_id ${exam.exam_id}`);
  seenExamIds.add(exam.exam_id);
  examByFile.set(file, exam);
  solvedQuestionCount += Array.isArray(exam.questions) ? exam.questions.length : 0;
  for (const message of validateSolvedExam(exam, { bankIds })) report(`${file}: ${message}`);
}

let index = [];
if (!existsSync(indexPath)) {
  report("data/index.json: missing");
} else {
  try {
    index = JSON.parse(readFileSync(indexPath, "utf8"));
  } catch (error) {
    report(`data/index.json: invalid JSON (${error.message})`);
  }
}

for (const message of validateSolvedExamIndex(index, { examFiles, examByFile })) report(message);

if (errors) process.exit(1);
console.log(`Validated ${questions.length} questions: 0 errors`);
console.log(`Validated ${examFiles.length} solved exams (${solvedQuestionCount} questions): 0 errors`);
