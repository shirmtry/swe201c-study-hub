import test from "node:test";
import assert from "node:assert/strict";
import { questions } from "../data/questions.js";

test("question bank has unique ids", () => {
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
});

test("every answer id belongs to an option", () => {
  for (const q of questions) {
    const ids = new Set(q.options.map(o => o.id));
    for (const answer of q.correctAnswers) assert.ok(ids.has(answer), `${q.id}: ${answer}`);
  }
});

test("single questions have one correct answer", () => {
  for (const q of questions.filter(q => q.type === "single")) assert.equal(q.correctAnswers.length, 1);
});

test("multiple questions have at least two correct answers", () => {
  for (const q of questions.filter(q => q.type === "multiple")) assert.ok(q.correctAnswers.length >= 2);
});

test("every question has a source and explanation", () => {
  for (const q of questions) {
    assert.ok(q.source?.length);
    assert.ok(q.explanation?.length);
  }
});
