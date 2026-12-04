const EXAM_TYPES = new Set(["FE", "PE"]);
const FE_QUESTION_TYPES = new Set(["single", "multiple"]);
const CONFIDENCE_LEVELS = new Set(["high", "medium", "low"]);
const OPTION_PATTERN = /^([A-J])\.\s+(\S[\s\S]*)$/;

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function optionLetters(options) {
  return options.map(option => {
    const match = String(option).match(OPTION_PATTERN);
    return match ? match[1] : null;
  });
}

export function validateSolvedExam(exam, { bankIds } = {}) {
  const errors = [];
  const add = message => errors.push(message);

  if (!exam || typeof exam !== "object" || Array.isArray(exam)) {
    return ["exam: root must be a JSON object"];
  }

  if (!isNonEmptyString(exam.exam_id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(exam.exam_id)) {
    add("exam.exam_id: must be a lowercase slug");
  }
  if (!isNonEmptyString(exam.exam_name)) add("exam.exam_name: missing");
  if (!EXAM_TYPES.has(exam.exam_type)) add("exam.exam_type: must be FE or PE");
  if (!isNonEmptyString(exam.source)) add("exam.source: missing");
  if (!isNonEmptyString(exam.extracted_at)) add("exam.extracted_at: missing");

  if (!exam.extraction || typeof exam.extraction !== "object" || Array.isArray(exam.extraction)) {
    add("exam.extraction: must be an object");
  } else {
    for (const field of ["method", "answer_key", "solve_passes"]) {
      if (!isNonEmptyString(exam.extraction[field])) add(`exam.extraction.${field}: missing`);
    }
    if (exam.extraction.vision_model !== null && !isNonEmptyString(exam.extraction.vision_model)) {
      add("exam.extraction.vision_model: must be null or a model name");
    }
  }

  if (!Array.isArray(exam.warnings) || exam.warnings.some(warning => typeof warning !== "string")) {
    add("exam.warnings: must be an array of strings");
  }

  if (!Array.isArray(exam.questions) || exam.questions.length === 0) {
    add("exam.questions: must be a non-empty array");
    return errors;
  }
  if (exam.question_count !== exam.questions.length) {
    add(`exam.question_count: expected ${exam.questions.length}, found ${exam.question_count}`);
  }

  const ids = new Set();
  const numbers = new Set();
  const bank = bankIds instanceof Set ? bankIds : null;

  if (exam.exam_type === "PE") {
    if (!exam.scenario || typeof exam.scenario !== "object" || Array.isArray(exam.scenario)) {
      add("exam.scenario: PE exams need a scenario object");
    } else {
      if (!isNonEmptyString(exam.scenario.title)) add("exam.scenario.title: missing");
      if (!Array.isArray(exam.scenario.context) || exam.scenario.context.length === 0 ||
          exam.scenario.context.some(paragraph => !isNonEmptyString(paragraph))) {
        add("exam.scenario.context: must be a non-empty array of paragraphs");
      }
    }

    for (const [index, question] of exam.questions.entries()) {
      const label = question && isNonEmptyString(question.id) ? question.id : `questions[${index}]`;
      if (!question || typeof question !== "object" || Array.isArray(question)) {
        add(`${label}: must be an object`);
        continue;
      }
      if (!isNonEmptyString(question.id)) {
        add(`${label}: missing id`);
      } else if (ids.has(question.id)) {
        add(`${label}: duplicate id`);
      } else {
        ids.add(question.id);
        if (isNonEmptyString(exam.exam_id) && !question.id.startsWith(`${exam.exam_id}-q`)) {
          add(`${label}: id must start with "${exam.exam_id}-q"`);
        }
      }
      if (!isPositiveInteger(question.number)) {
        add(`${label}: number must be a positive integer`);
      } else if (numbers.has(question.number)) {
        add(`${label}: duplicate question number ${question.number}`);
      } else {
        numbers.add(question.number);
      }
      if (question.type !== "essay") add(`${label}: PE questions must have type "essay"`);
      if (!isNonEmptyString(question.question)) add(`${label}: missing question text`);
      if (!isNonEmptyString(question.text)) add(`${label}: missing text (the viewer needs it)`);
      if (isNonEmptyString(question.question) && isNonEmptyString(question.text) && question.question !== question.text) {
        add(`${label}: text must equal question`);
      }
      if (question.code !== null && typeof question.code !== "string") add(`${label}: code must be null or a string`);
      if (!isNonEmptyString(question.answerSource)) add(`${label}: missing answerSource`);
      if (!CONFIDENCE_LEVELS.has(question.confidence)) add(`${label}: confidence must be high, medium, or low`);
      if (!isNonEmptyString(question.topic)) add(`${label}: missing topic`);
      if (!Array.isArray(question.keyPoints) || question.keyPoints.length === 0 ||
          question.keyPoints.some(point => !isNonEmptyString(point))) {
        add(`${label}: keyPoints must be a non-empty array of strings`);
      }
      if (!Array.isArray(question.commonMistakes) || question.commonMistakes.length === 0 ||
          question.commonMistakes.some(point => !isNonEmptyString(point))) {
        add(`${label}: commonMistakes must be a non-empty array of strings`);
      }
      if (!question.solution || typeof question.solution !== "object" || Array.isArray(question.solution)) {
        add(`${label}: solution must be an object`);
      } else {
        const solution = question.solution;
        if (!Array.isArray(solution.steps) || solution.steps.length === 0) {
          add(`${label}: solution.steps must be a non-empty array`);
        } else {
          solution.steps.forEach((step, stepIndex) => {
            if (!step || typeof step !== "object" || Array.isArray(step)) {
              add(`${label}: solution.steps[${stepIndex}] must be an object`);
              return;
            }
            if (!isNonEmptyString(step.title)) add(`${label}: solution.steps[${stepIndex}].title missing`);
            if (!isNonEmptyString(step.detail)) add(`${label}: solution.steps[${stepIndex}].detail missing`);
          });
        }
        if (!isNonEmptyString(solution.finalAnswer)) add(`${label}: solution.finalAnswer missing`);
        if (solution.code !== null && typeof solution.code !== "string") add(`${label}: solution.code must be null or a string`);
        if (solution.codeLanguage !== null && typeof solution.codeLanguage !== "string") add(`${label}: solution.codeLanguage must be null or a string`);
        if (solution.mermaid !== null && typeof solution.mermaid !== "string") add(`${label}: solution.mermaid must be null or a string`);
      }
      if (question.parseWarning !== null && typeof question.parseWarning !== "string") {
        add(`${label}: parseWarning must be null or a string`);
      }
      if (question.confidence === "low" && !isNonEmptyString(question.parseWarning)) {
        add(`${label}: low-confidence questions must include a parseWarning`);
      }
    }
    return errors;
  }

  for (const [index, question] of exam.questions.entries()) {
    const label = question && isNonEmptyString(question.id) ? question.id : `questions[${index}]`;

    if (!question || typeof question !== "object" || Array.isArray(question)) {
      add(`${label}: must be an object`);
      continue;
    }
    if (!isNonEmptyString(question.id)) {
      add(`${label}: missing id`);
    } else if (ids.has(question.id)) {
      add(`${label}: duplicate id`);
    } else {
      ids.add(question.id);
      if (isNonEmptyString(exam.exam_id) && !question.id.startsWith(`${exam.exam_id}-q`)) {
        add(`${label}: id must start with "${exam.exam_id}-q"`);
      }
    }
    if (!isPositiveInteger(question.number)) {
      add(`${label}: number must be a positive integer`);
    } else if (numbers.has(question.number)) {
      add(`${label}: duplicate question number ${question.number}`);
    } else {
      numbers.add(question.number);
    }
    if (!FE_QUESTION_TYPES.has(question.type)) add(`${label}: type must be single or multiple`);
    if (!isNonEmptyString(question.question)) add(`${label}: missing question text`);
    if (!isNonEmptyString(question.text)) add(`${label}: missing text (the viewer needs it)`);
    if (isNonEmptyString(question.question) && isNonEmptyString(question.text) && question.question !== question.text) {
      add(`${label}: text must equal question`);
    }
    if (question.code !== null && typeof question.code !== "string") add(`${label}: code must be null or a string`);

    if (!Array.isArray(question.options) || question.options.length < 2) {
      add(`${label}: options must contain at least two choices`);
      continue;
    }
    const letters = [];
    for (const [optionIndex, option] of question.options.entries()) {
      if (!isNonEmptyString(option)) {
        add(`${label}: options[${optionIndex}] must be a non-empty string`);
        continue;
      }
      const match = option.match(OPTION_PATTERN);
      if (!match) {
        add(`${label}: options[${optionIndex}] must start with "<letter>. "`);
        continue;
      }
      const expected = String.fromCharCode(65 + optionIndex);
      if (match[1] !== expected) add(`${label}: options[${optionIndex}] expected letter ${expected}, found ${match[1]}`);
      letters.push(match[1]);
    }
    const optionSet = new Set(letters);
    if (optionSet.size !== letters.length) add(`${label}: duplicate option letters`);

    if (!Array.isArray(question.answer) || question.answer.length === 0) {
      add(`${label}: answer must be a non-empty array`);
    } else {
      if (new Set(question.answer).size !== question.answer.length) add(`${label}: duplicate answer letters`);
      for (const answer of question.answer) {
        if (!optionSet.has(answer)) add(`${label}: answer ${answer} is not an option`);
      }
      if (question.type === "single" && question.answer.length !== 1) {
        add(`${label}: single questions must have exactly one answer`);
      }
      if (question.type === "multiple" && question.answer.length < 2) {
        add(`${label}: multiple questions must have at least two answers`);
      }
    }

    if (!isNonEmptyString(question.answerSource)) add(`${label}: missing answerSource`);
    if (!CONFIDENCE_LEVELS.has(question.confidence)) add(`${label}: confidence must be high, medium, or low`);
    if (!isNonEmptyString(question.topic)) add(`${label}: missing topic`);

    if (!question.explanation || typeof question.explanation !== "object" || Array.isArray(question.explanation)) {
      add(`${label}: explanation must be an object`);
    } else {
      const explanation = question.explanation;
      if (!isNonEmptyString(explanation.whyCorrect)) add(`${label}: explanation.whyCorrect missing`);
      if (!isNonEmptyString(explanation.keyConcept)) add(`${label}: explanation.keyConcept missing`);
      if (!isNonEmptyString(explanation.memoryTip)) add(`${label}: explanation.memoryTip missing`);
      if (!explanation.whyOthersWrong || typeof explanation.whyOthersWrong !== "object" || Array.isArray(explanation.whyOthersWrong)) {
        add(`${label}: explanation.whyOthersWrong must be an object`);
      } else {
        const answers = new Set(Array.isArray(question.answer) ? question.answer : []);
        const wrongLetters = letters.filter(letter => !answers.has(letter));
        const explained = Object.keys(explanation.whyOthersWrong);
        for (const letter of wrongLetters) {
          if (!explained.includes(letter)) add(`${label}: explanation.whyOthersWrong missing option ${letter}`);
        }
        for (const letter of explained) {
          if (!wrongLetters.includes(letter)) add(`${label}: explanation.whyOthersWrong has unexpected option ${letter}`);
          if (!isNonEmptyString(explanation.whyOthersWrong[letter])) {
            add(`${label}: explanation.whyOthersWrong.${letter} must be a non-empty string`);
          }
        }
      }
    }

    if (question.duplicateGroup !== null && !isNonEmptyString(question.duplicateGroup)) {
      add(`${label}: duplicateGroup must be null or a non-empty string`);
    }
    if (!isPositiveInteger(question.occurrences)) add(`${label}: occurrences must be a positive integer`);
    if (question.duplicateGroup === null && question.occurrences !== 1) {
      add(`${label}: occurrences must be 1 when duplicateGroup is null`);
    }
    if (!Array.isArray(question.relatedBankIds) || question.relatedBankIds.some(id => typeof id !== "string")) {
      add(`${label}: relatedBankIds must be an array of strings`);
    } else if (bank) {
      for (const id of question.relatedBankIds) {
        if (!bank.has(id)) add(`${label}: relatedBankIds contains unknown bank id ${id}`);
      }
    }
    if (question.parseWarning !== null && typeof question.parseWarning !== "string") {
      add(`${label}: parseWarning must be null or a string`);
    }
    if (question.confidence === "low" && !isNonEmptyString(question.parseWarning)) {
      add(`${label}: low-confidence questions must include a parseWarning`);
    }
  }

  return errors;
}

export function validateSolvedExamIndex(index, { examFiles, examByFile } = {}) {
  const errors = [];
  const add = message => errors.push(message);

  if (!Array.isArray(index)) return ["data/index.json: must be an array"];

  const seenIds = new Set();
  const seenFiles = new Set();

  for (const [position, entry] of index.entries()) {
    const label = `data/index.json[${position}]`;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      add(`${label}: must be an object`);
      continue;
    }
    if (!isNonEmptyString(entry.exam_id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.exam_id)) {
      add(`${label}.exam_id: must be a lowercase slug`);
    } else if (seenIds.has(entry.exam_id)) {
      add(`${label}.exam_id: duplicate ${entry.exam_id}`);
    } else {
      seenIds.add(entry.exam_id);
    }
    if (!isNonEmptyString(entry.exam_name)) add(`${label}.exam_name: missing`);
    if (!EXAM_TYPES.has(entry.exam_type)) add(`${label}.exam_type: must be FE or PE`);
    if (!isPositiveInteger(entry.question_count)) add(`${label}.question_count: must be a positive integer`);
    if (typeof entry.file !== "string" || !/^solved-exams\/[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(entry.file)) {
      add(`${label}.file: must match solved-exams/<slug>.json`);
      continue;
    }
    if (seenFiles.has(entry.file)) add(`${label}.file: duplicate ${entry.file}`);
    seenFiles.add(entry.file);

    if (examFiles && !examFiles.includes(entry.file)) {
      add(`${label}.file: file not found`);
      continue;
    }
    const exam = examByFile && examByFile.get(entry.file);
    if (!exam) continue;
    if (entry.exam_id !== exam.exam_id) add(`${label}.exam_id: does not match ${entry.file}`);
    if (entry.exam_name !== exam.exam_name) add(`${label}.exam_name: does not match ${entry.file}`);
    if (entry.exam_type !== exam.exam_type) add(`${label}.exam_type: does not match ${entry.file}`);
    if (entry.question_count !== exam.question_count) add(`${label}.question_count: does not match ${entry.file}`);
  }

  if (examFiles) {
    for (const file of examFiles) {
      if (!seenFiles.has(file)) add(`${file}: missing from data/index.json`);
    }
  }

  return errors;
}
