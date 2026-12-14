import test from "node:test";
import assert from "node:assert/strict";
import { questions } from "../data/questions.js";
import { checkAnswers, generateExam, summarizeExam, validateProgressBackup } from "../data/logic.js";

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
  for (const q of questions.filter(q => q.type === "single" && q.verificationStatus === "verified")) assert.equal(q.correctAnswers.length, 1);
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

test("scoring rejects partially selected multiple answers", () => {
  const q = questions.find(item => item.type === "multiple" && item.verificationStatus === "verified");
  assert.ok(q);
  assert.equal(checkAnswers(q, q.correctAnswers.slice(0, -1)).correct, false);
});

test("exam generation excludes uncertain answers", () => {
  const exam = generateExam(questions, 40, "", () => 0.25);
  assert.ok(exam.length <= 40);
  assert.ok(exam.every(q => q.verificationStatus === "verified"));
});

test("exam summary awards exact multiple-answer combinations only", () => {
  const q = questions.find(item => item.type === "multiple" && item.verificationStatus === "verified");
  const result = summarizeExam([q], { [q.id]: q.correctAnswers });
  assert.equal(result.score, 1);
  const wrong = summarizeExam([q], { [q.id]: [q.correctAnswers[0]] });
  assert.equal(wrong.score, 0);
});

test("progress backup validation rejects corrupted data", () => {
  assert.equal(validateProgressBackup({progress:{answered:{},bookmarks:[],incorrect:[],examResults:[]}}), true);
  assert.equal(validateProgressBackup({progress:{answered:{},bookmarks:"bad",incorrect:[],examResults:[]}}), false);
});

test("fragmentary source extractions are kept out of scoring", () => {
  const fragmentIds = [
    "src-0003", "src-0019", "src-0024", "src-0040", "src-0094", "src-0099",
    "src-0120", "src-0127", "src-0130", "src-0186", "src-0189", "src-0207"
  ];
  for (const id of fragmentIds) {
    const question = questions.find(item => item.id === id);
    assert.ok(question, id);
    assert.equal(question.verificationStatus, "uncertain", id);
    assert.equal(question.verified, false, id);
    assert.ok(question.reviewReason?.length, id);
  }
  const merged = questions.find(item => item.id === "src-0021");
  assert.ok(merged && !/^32\./.test(merged.question));
});

test("verified questions have at least two options", () => {
  for (const question of questions.filter(item => item.verificationStatus === "verified")) {
    assert.ok(question.options.length >= 2, question.id);
  }
});
