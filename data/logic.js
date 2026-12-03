export function checkAnswers(question, selected) {
  if (question.verificationStatus !== "verified") return { checked: false, correct: false, reason: "answer-uncertain" };
  const selectedSet = new Set(selected);
  const correct = question.correctAnswers.length === selectedSet.size &&
    question.correctAnswers.every(answer => selectedSet.has(answer));
  return { checked: true, correct };
}

export function generateExam(questions, count, topic, random = Math.random) {
  let pool = questions.filter(question => question.verificationStatus === "verified");
  if (topic) pool = pool.filter(question => question.topic === topic);
  const shuffled = [...pool].sort(() => random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length)).map(question => ({
    ...question,
    options: [...question.options].sort(() => random() - 0.5)
  }));
}

export function summarizeExam(examQuestions, answers) {
  let correct = 0;
  const byTopic = {};
  for (const question of examQuestions) {
    const result = checkAnswers(question, answers[question.id] || []);
    byTopic[question.topic] ||= { correct: 0, total: 0 };
    byTopic[question.topic].total++;
    if (result.correct) {
      correct++;
      byTopic[question.topic].correct++;
    }
  }
  const total = examQuestions.length;
  return { score: correct, total, percentage: total ? Math.round(correct / total * 100) : 0, byTopic };
}

export function validateProgressBackup(backup) {
  if (!backup || typeof backup !== "object" || !backup.progress) return false;
  const p = backup.progress;
  return p && typeof p === "object" &&
    p.answered && typeof p.answered === "object" &&
    Array.isArray(p.bookmarks) &&
    Array.isArray(p.incorrect) &&
    Array.isArray(p.examResults);
}
