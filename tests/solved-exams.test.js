import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { questions } from "../data/questions.js";
import { validateSolvedExam, validateSolvedExamIndex } from "../scripts/solved-exam-schema.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const bankIds = new Set(questions.map(question => question.id));

function loadJson(relativePath) {
  return JSON.parse(readFileSync(path.join(root, relativePath), "utf8"));
}

function sampleExam() {
  return {
    exam_id: "sample-exam",
    exam_name: "Sample exam",
    exam_type: "FE",
    source: "unit test",
    question_count: 1,
    extracted_at: "2026-01-01",
    extraction: {
      method: "manual",
      answer_key: "unit test",
      solve_passes: "two passes",
      vision_model: null,
      vision_model_note: "not used"
    },
    warnings: [],
    questions: [
      {
        id: "sample-exam-q1",
        number: 1,
        type: "single",
        question: "Which option is correct?",
        text: "Which option is correct?",
        code: null,
        options: ["A. First", "B. Second"],
        answer: ["A"],
        answerSource: "unit test",
        confidence: "high",
        topic: "Testing",
        explanation: {
          whyCorrect: "The first option is correct.",
          whyOthersWrong: { B: "The second option is not correct." },
          keyConcept: "A concept",
          memoryTip: "A tip"
        },
        duplicateGroup: null,
        occurrences: 1,
        relatedBankIds: [],
        parseWarning: null
      }
    ]
  };
}

function samplePeExam() {
  return {
    exam_id: "sample-pe",
    exam_name: "Sample PE",
    exam_type: "PE",
    source: "unit test",
    question_count: 1,
    extracted_at: "2026-01-01",
    extraction: {
      method: "manual",
      answer_key: "unit test",
      solve_passes: "two passes",
      vision_model: null,
      vision_model_note: "not used"
    },
    scenario: {
      title: "Sample scenario",
      context: ["A study scenario for the PE schema."]
    },
    warnings: [],
    questions: [
      {
        id: "sample-pe-q1",
        number: 1,
        type: "essay",
        question: "Explain the sample requirement.",
        text: "Explain the sample requirement.",
        code: null,
        answerSource: "unit test",
        confidence: "high",
        topic: "Requirements",
        solution: {
          steps: [{ title: "Read the scenario", detail: "Identify the actors and their goals." }],
          finalAnswer: "The sample final answer.",
          code: null,
          codeLanguage: null,
          mermaid: "flowchart TD\n  A[Start] --> B[Finish]"
        },
        keyPoints: ["Key point"],
        commonMistakes: ["Common mistake"],
        duplicateGroup: null,
        occurrences: 1,
        parseWarning: null
      }
    ]
  };
}

test("FE SP22 HCM solved exam satisfies the solved-exam schema", () => {
  const exam = loadJson("data/solved-exams/fe-sp22-hcm.json");
  assert.deepEqual(validateSolvedExam(exam, { bankIds }), []);
  assert.equal(exam.questions.length, 50);
  assert.deepEqual(exam.questions.map(question => question.number), Array.from({ length: 50 }, (_, index) => index + 1));
  assert.deepEqual(
    exam.questions.filter(question => question.confidence === "low").map(question => question.number),
    [13, 20, 38, 40]
  );
  assert.ok(exam.questions.every(question => Array.isArray(question.answer) && question.answer.length === 1));
});

test("PE solved exams satisfy the study-only schema", () => {
  const valid = samplePeExam();
  assert.deepEqual(validateSolvedExam(valid, { bankIds }), []);

  const missingScenario = samplePeExam();
  delete missingScenario.scenario;
  assert.ok(validateSolvedExam(missingScenario).some(error => error.includes("scenario")));

  const notEssay = samplePeExam();
  notEssay.questions[0].type = "single";
  assert.ok(validateSolvedExam(notEssay).some(error => error.includes('type "essay"')));

  const missingSteps = samplePeExam();
  missingSteps.questions[0].solution.steps = [];
  assert.ok(validateSolvedExam(missingSteps).some(error => error.includes("solution.steps")));

  const missingFinalAnswer = samplePeExam();
  delete missingFinalAnswer.questions[0].solution.finalAnswer;
  assert.ok(validateSolvedExam(missingFinalAnswer).some(error => error.includes("solution.finalAnswer")));

  const lowWithoutWarning = samplePeExam();
  lowWithoutWarning.questions[0].confidence = "low";
  assert.ok(validateSolvedExam(lowWithoutWarning).some(error => error.includes("parseWarning")));

  const peFiles = [
    "pe-course-registration",
    "pe-campus-automation",
    "pe-campus-retake-automation",
    "pe-babysitter",
    "pe-mentcare",
    "pe-online-booking",
    "pe-mamaspa-theory"
  ];
  for (const file of peFiles) {
    const exam = loadJson(`data/solved-exams/${file}.json`);
    assert.deepEqual(validateSolvedExam(exam, { bankIds }), [], file);
    assert.equal(exam.exam_type, "PE");
    assert.ok(exam.questions.every(question => question.type === "essay"));
    assert.ok(exam.questions.every(question => question.solution.steps.length > 0));
  }
});

test("solved-exam schema rejects missing or inconsistent fields", () => {
  const valid = sampleExam();
  assert.deepEqual(validateSolvedExam(valid, { bankIds }), []);

  const missingExplanation = sampleExam();
  delete missingExplanation.questions[0].explanation;
  assert.ok(validateSolvedExam(missingExplanation).some(error => error.includes("explanation must be an object")));

  const wrongOptionLetter = sampleExam();
  wrongOptionLetter.questions[0].options[1] = "C. Second";
  assert.ok(validateSolvedExam(wrongOptionLetter).some(error => error.includes("expected letter B")));

  const invalidAnswer = sampleExam();
  invalidAnswer.questions[0].answer = ["C"];
  assert.ok(validateSolvedExam(invalidAnswer).some(error => error.includes("answer C is not an option")));

  const lowWithoutWarning = sampleExam();
  lowWithoutWarning.questions[0].confidence = "low";
  assert.ok(validateSolvedExam(lowWithoutWarning).some(error => error.includes("parseWarning")));

  const duplicateNumber = sampleExam();
  duplicateNumber.questions.push({ ...sampleExam().questions[0], id: "sample-exam-q2" });
  duplicateNumber.question_count = 2;
  assert.ok(validateSolvedExam(duplicateNumber).some(error => error.includes("duplicate question number")));

  const incompleteWrongExplanation = sampleExam();
  delete incompleteWrongExplanation.questions[0].explanation.whyOthersWrong.B;
  assert.ok(validateSolvedExam(incompleteWrongExplanation).some(error => error.includes("missing option B")));

  const unknownBankReference = sampleExam();
  unknownBankReference.questions[0].relatedBankIds = ["src-does-not-exist"];
  assert.ok(validateSolvedExam(unknownBankReference, { bankIds }).some(error => error.includes("unknown bank id")));
});

test("data/index.json entries match the solved exam files", () => {
  const index = loadJson("data/index.json");
  const examFiles = index.map(entry => entry.file);
  const examByFile = new Map(examFiles.map(file => [file, loadJson(`data/${file}`)]));
  assert.deepEqual(validateSolvedExamIndex(index, { examFiles, examByFile }), []);

  const missingFile = [{ ...index[0], file: "solved-exams/missing.json" }];
  assert.ok(validateSolvedExamIndex(missingFile, {
    examFiles,
    examByFile
  }).some(error => error.includes("file not found")));

  const wrongCount = [{ ...index[0], question_count: 49 }];
  assert.ok(validateSolvedExamIndex(wrongCount, {
    examFiles,
    examByFile
  }).some(error => error.includes("question_count")));
});
