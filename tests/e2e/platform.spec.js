import { test, expect } from "@playwright/test";

test("home, materials, question bank, memory notes, and dashboard load", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Hiểu software engineering")).toBeVisible();
  await page.locator('a[href="#materials"]').first().click();
  await expect(page.getByRole("heading", { name: "Bản đồ khóa học" })).toBeVisible();
  await page.locator('a[href="#questions"]').first().click();
  await expect(page.getByRole("heading", { name: "Luyện tập câu hỏi" })).toBeVisible();
  await expect(page.locator(".question-card")).toBeVisible();
  await page.locator('a[href="#memory"]').first().click();
  await expect(page.getByRole("heading", { name: "Điểm cần nhớ" })).toBeVisible();
  await page.locator('a[href="#dashboard"]').first().click();
  await expect(page.getByRole("heading", { name: "Tiến độ của bạn" })).toBeVisible();
});

test("question checking and bookmark work", async ({ page }) => {
  await page.goto("/#questions");
  await expect(page.locator(".question-card")).toBeVisible();
  const firstOption = page.locator('input[name="answer"]').first();
  await firstOption.check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  await expect(page.locator(".feedback")).toBeVisible();
  await page.locator("#bookmark").click();
  await expect(page.locator("#bookmark")).toContainText("Đã đánh dấu");
});

test("explanations are hidden by default and incorrect answers can be redone from review", async ({ page }) => {
  await page.goto("/#questions");
  await page.locator('input[name="answer"][value="a"]').check();
  await page.getByRole("button", { name: "Kiểm tra đáp án" }).click();
  const explanation = page.locator("[data-explanation-text]");
  await expect(explanation).toBeHidden();
  await page.getByRole("button", { name: "Hiện giải thích" }).click();
  await expect(explanation).toBeVisible();
  await page.getByRole("button", { name: "Ẩn giải thích" }).click();
  await expect(explanation).toBeHidden();

  await page.goto("/#review");
  await expect(page.getByRole("button", { name: "Kiểm tra lại" })).toBeVisible();
  await page.locator('input[name="answer"][value="c"]').check();
  await page.getByRole("button", { name: "Kiểm tra lại" }).click();
  await expect(page.getByText("Chưa có gì để ôn")).toBeVisible();
});

test("exam can start and submit", async ({ page }) => {
  await page.goto("/#exam");
  await page.selectOption("#exam-count", "10");
  await page.selectOption("#exam-time", "15");
  await page.getByRole("button", { name: "Bắt đầu thi" }).click();
  await expect(page.locator("#exam-timer")).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await page.locator('input[name="exam-answer"]').first().check();
    await page.locator("#exam-next").click();
  }
  await expect(page.getByRole("heading", { name: "Kết quả của bạn" })).toBeVisible();
  const metrics = await page.locator(".result-grid .metric").allTextContents();
  expect(metrics).toHaveLength(4);
  expect(metrics[0]).toMatch(/^\d+%$/);
  expect(metrics[1]).toMatch(/^\d+$/);
  expect(metrics[2]).toMatch(/^\d+$/);
  expect(metrics[3]).toBe("10");
});

test("web build disables the AgentRouter image analyzer", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href="#vision"]')).toBeHidden();
  await page.goto("/#vision");
  await expect(page.getByRole("heading", { name: "Phân tích ảnh không khả dụng trên bản web" })).toBeVisible();
  await expect(page.locator("#vision-image")).toHaveCount(0);
});

test("solved exam library lists FE and PE sets and keeps PE sections collapsed", async ({ page }) => {
  await page.route("**/data/index.json", route => route.fulfill({
    contentType: "application/json",
    body: JSON.stringify([
      {
        exam_id: "sample-pe",
        exam_name: "Sample PE",
        exam_type: "PE",
        file: "solved-exams/sample.json",
        question_count: 1
      },
      {
        exam_id: "sample-fe",
        exam_name: "Sample FE",
        exam_type: "FE",
        file: "solved-exams/fe.json",
        question_count: 1
      }
    ])
  }));
  await page.route("**/data/solved-exams/sample.json", route => route.fulfill({
    contentType: "application/json",
    body: JSON.stringify({
      exam_id: "sample-pe",
      exam_name: "Sample PE",
      exam_type: "PE",
      source: "unit test",
      question_count: 1,
      scenario: {
        title: "Sample scenario",
        context: ["A short study scenario."]
      },
      warnings: [],
      questions: [{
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
          steps: [{ title: "Step one", detail: "Read the scenario carefully." }],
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
      }]
    })
  }));
  await page.route("**/data/solved-exams/fe.json", route => route.fulfill({
    contentType: "application/json",
    body: JSON.stringify({
      exam_id: "sample-fe",
      exam_name: "Sample FE",
      exam_type: "FE",
      source: "unit test",
      question_count: 1,
      warnings: [],
      questions: [{
        id: "sample-fe-q1",
        number: 1,
        type: "single",
        question: "Which option is correct?",
        text: "Which option is correct?",
        code: null,
        options: ["A. Incorrect", "B. Correct"],
        answer: ["B"],
        answerSource: "unit test",
        confidence: "high",
        topic: "Testing",
        explanation: {
          whyCorrect: "The source identifies option B.",
          whyOthersWrong: { A: "The source does not identify option A." },
          keyConcept: "Verification",
          memoryTip: "Read the source key."
        },
        duplicateGroup: null,
        occurrences: 1,
        relatedBankIds: [],
        parseWarning: null
      }]
    })
  }));

  await page.goto("/#solved");
  await expect(page.getByRole("heading", { name: "Thư viện đề thi" })).toBeVisible();
  await expect(page.getByText(/không có đồng hồ hay nộp bài/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /Sample FE/ })).toBeVisible();
  await page.getByRole("button", { name: /Sample PE/ }).click();
  await expect(page.getByText("Explain the sample requirement.")).toBeVisible();
  await expect(page.getByText("A short study scenario.")).toBeVisible();
  const steps = page.locator("details.study-section", { hasText: "Các bước giải" });
  await expect(steps).not.toHaveAttribute("open", "");
  await expect(page.getByText("Read the scenario carefully.")).toBeHidden();
  await steps.locator("summary").click();
  await expect(page.getByText("Read the scenario carefully.")).toBeVisible();
  await expect(page.locator("#exam-timer")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Nộp bài" })).toHaveCount(0);

  await page.getByRole("button", { name: /Sample FE/ }).click();
  await expect(page.locator(".solved-option.correct")).toContainText("B. Correct");
  const explanation = page.locator(".solved-explanation");
  await expect(explanation).toBeHidden();
  await page.getByRole("button", { name: "Hiện giải thích" }).click();
  await expect(explanation).toBeVisible();
});

test("study exam catalog searches, renders answers, and persists study progress and theme", async ({ page }) => {
  const consoleErrors = [];
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await page.goto("/");
  await expect(page.locator("#home-exam-list [data-study-exam]")).toHaveCount(12);
  await page.locator("#home-exam-search").fill("Final Fall 2021");
  await expect(page.locator("#home-exam-list [data-study-exam]")).toHaveCount(1);
  await page.getByRole("button", { name: /Final Fall 2021/ }).click();
  await expect(page.locator(".study-question").first()).toBeVisible();
  const question = page.locator(".study-question").first();
  const answer = question.locator("[data-study-answer]");
  await page.locator("#toggle-all-study-answers").click();
  await expect(page.locator("[data-study-answer]").first()).toBeVisible();
  await page.locator("#toggle-all-study-answers").click();
  await expect(page.locator("[data-study-answer]").first()).toBeHidden();
  await expect(answer).toBeHidden();
  await question.getByRole("button", { name: "Hiện đáp án" }).click();
  await expect(answer).toBeVisible();
  await page.locator("#study-next").click();
  await expect(page.locator("#study-previous")).toBeEnabled();
  await page.locator("#study-previous").click();
  await question.hover();
  await expect(page.locator("#study-view-progress")).toContainText("/ 6");
  await question.getByRole("button", { name: "Đánh dấu khó" }).click();
  await expect(question.getByRole("button", { name: "Đã đánh dấu khó" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("swe201c-progress"))))
    .toMatchObject({ viewedQuestions: expect.arrayContaining(["final-fall-2021:q1"]), hardQuestions: ["final-fall-2021:q1"] });

  await page.locator("#theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator('[data-study-exam="final-fall-2021"]').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("swe201c-progress"))))
    .toMatchObject({ viewedQuestions: expect.arrayContaining(["final-fall-2021:q1"]) });
  page.once("dialog", dialog => dialog.accept());
  await page.locator("#reset-study-progress").click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("swe201c-progress"))).toBeNull();
  await expect(page.locator("#study-view-progress")).toContainText("0 / 6");
  expect(consoleErrors).toEqual([]);
});

test("exam source images are available in the web build", async ({ page }) => {
  await page.goto("/#solved");
  await page.getByRole("button", { name: /FE SU22/ }).click();
  const sourceImages = page.locator(".source-images");
  await sourceImages.locator("summary").click();
  const image = sourceImages.locator("img").first();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBeGreaterThan(0);
});

test("PE SU22 answers use Agile Scrum, user stories, story map, and full testing", async ({ page }) => {
  await page.goto("/#solved");
  await page.locator('[data-study-exam="cac-dang-de-pe-final-su22"]').click();
  await expect(page.locator(".study-question").first()).toBeVisible();
  await page.locator("#toggle-all-study-answers").click();
  await expect(page.getByText(/Agile\/Scrum, không phải Waterfall/i).first()).toBeVisible();
  await expect(page.getByText(/Không đồng ý hoàn toàn, hoặc chỉ đồng ý có điều kiện/i)).toBeVisible();
  await expect(page.getByText(/Unit Testing \(Jest\/Vitest\)/i)).toBeVisible();
  await expect(page.getByText(/Backbone.*Đăng ký/i).first()).toBeVisible();
});

test("core study pages need no external network and render Mermaid locally", async ({ page }) => {
  const externalRequests = [];
  await page.route("**/*", route => {
    const url = route.request().url();
    if (url.startsWith("http://127.0.0.1:3000")) return route.continue();
    externalRequests.push(url);
    return route.abort();
  });

  await page.goto("/#solved");
  await expect(page.getByRole("heading", { name: "Thư viện đề thi" })).toBeVisible();
  await page.locator('[data-solved-file="solved-exams/pe-babysitter.json"]').click();
  await expect(page.locator(".pe-question").first()).toBeVisible();
  const mermaidSection = page.locator(".pe-question details", { has: page.locator(".mermaid") }).first();
  await mermaidSection.locator("summary").click();
  await expect(page.locator(".mermaid svg").first()).toBeVisible();
  expect(externalRequests).toEqual([]);
});

test("question search and filters keep their state and can be cleared", async ({ page }) => {
  await page.goto("/#questions");
  await page.locator("#question-search").pressSequentially("agile", { delay: 40 });
  await expect(page.locator("#question-search")).toHaveValue("agile");
  await expect(page.locator("#question-search")).toBeFocused();

  await page.selectOption("#topic-filter", "Testing");
  await expect(page.locator("#topic-filter")).toHaveValue("Testing");
  await expect(page.locator("#question-search")).toHaveValue("agile");
  await expect(page.locator(".empty h3")).toHaveText("Không có câu hỏi phù hợp");

  await page.getByRole("button", { name: "Xóa bộ lọc" }).click();
  await expect(page.locator("#question-search")).toHaveValue("");
  await expect(page.locator("#topic-filter")).toHaveValue("");
  await expect(page.locator(".question-meta span").last()).toHaveText("1 / 284");
});

test("mobile study shell stacks source and solution tabs", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#solved");
  await page.locator("#sidebar-mobile-toggle").click();
  await page.locator('[data-study-exam="cac-dang-de-pe-final-su22"]').click();
  await expect(page.locator('[data-mobile-tab="source"]')).toBeVisible();
  await page.locator('[data-mobile-tab="answer"]').click();
  await expect(page.locator(".answer-panel")).toBeVisible();
  await page.locator('[data-mobile-tab="source"]').click();
  await expect(page.locator(".source-panel")).toBeVisible();
  await page.locator("#sidebar-mobile-toggle").click();
  await expect(page.locator("#study-sidebar")).toHaveClass(/open/);
});