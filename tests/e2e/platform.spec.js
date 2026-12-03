import { test, expect } from "@playwright/test";

test("home, materials, question bank, and dashboard load", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Understand software engineering")).toBeVisible();
  await page.locator('a[href="#materials"]').first().click();
  await expect(page.getByRole("heading", { name: "Course map" })).toBeVisible();
  await page.locator('a[href="#questions"]').first().click();
  await expect(page.getByRole("heading", { name: "Practice questions" })).toBeVisible();
  await expect(page.locator(".question-card")).toBeVisible();
  await page.locator('a[href="#dashboard"]').first().click();
  await expect(page.getByRole("heading", { name: "Your progress" })).toBeVisible();
});

test("question checking and bookmark work", async ({ page }) => {
  await page.goto("/#questions");
  await expect(page.locator(".question-card")).toBeVisible();
  const firstOption = page.locator('input[name="answer"]').first();
  await firstOption.check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator(".feedback")).toBeVisible();
  await page.locator("#bookmark").click();
  await expect(page.locator("#bookmark")).toContainText("Bookmarked");
});

test("exam can start and submit", async ({ page }) => {
  await page.goto("/#exam");
  await page.selectOption("#exam-count", "10");
  await page.selectOption("#exam-time", "15");
  await page.getByRole("button", { name: "Start examination" }).click();
  await expect(page.locator("#exam-timer")).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await page.locator('input[name="exam-answer"]').first().check();
    await page.locator("#exam-next").click();
  }
  await expect(page.getByRole("heading", { name: "Your result" })).toBeVisible();
});
