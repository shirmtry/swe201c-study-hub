import { questions } from "../data/questions.js";

const seen = new Set();
let errors = 0;
for (const q of questions) {
  if (!q.id || seen.has(q.id)) errors++, console.error(`Invalid or duplicate id: ${q.id}`);
  seen.add(q.id);
  if (!q.topic || !q.question || !q.explanation) errors++, console.error(`${q.id}: missing required text`);
  if (!["single", "multiple"].includes(q.type)) errors++, console.error(`${q.id}: invalid type`);
  if (!q.options?.length) errors++, console.error(`${q.id}: missing options`);
  const optionIds = new Set(q.options.map(o => o.id));
  for (const o of q.options) if (!o.id || !o.text) errors++, console.error(`${q.id}: invalid option`);
  if (q.correctAnswers.length === 0 && q.verificationStatus === "verified") errors++, console.error(`${q.id}: missing answers`);
  if (q.correctAnswers.some(id => !optionIds.has(id))) errors++, console.error(`${q.id}: invalid correct answer id`);
  if (q.type === "single" && q.verificationStatus === "verified" && q.correctAnswers.length !== 1) errors++, console.error(`${q.id}: single answer has multiple answers`);
  if (typeof q.verified !== "boolean") errors++, console.error(`${q.id}: verification status missing`);
  if (!["verified", "uncertain", "unverified"].includes(q.verificationStatus)) errors++, console.error(`${q.id}: invalid verificationStatus`);
  if (!["source-derived", "generated"].includes(q.contentType)) errors++, console.error(`${q.id}: invalid contentType`);
}
if (errors) process.exit(1);
console.log(`Validated ${questions.length} questions: 0 errors`);
