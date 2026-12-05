import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const consoleErrors = [];
page.on("console", message => {
  if (message.type() === "error") consoleErrors.push(message.text());
});

await page.goto("https://swe201c.vercel.app/#solved", { waitUntil: "networkidle" });
await page.waitForSelector("[data-study-exam]", { timeout: 15000 });
await page.locator("[data-study-exam=cac-dang-de-pe-final-su22]").click();
await page.waitForSelector(".study-question", { timeout: 15000 });
await page.screenshot({ path: "test-results/swe201c-pe-su22-live.png", fullPage: true });
await page.locator("#toggle-all-study-answers").click();
const text = await page.locator(".answer-panel").innerText();

console.log(JSON.stringify({
  title: await page.title(),
  questions: await page.locator(".study-question").count(),
  hasAgile: text.includes("Agile/Scrum"),
  hasLean: text.includes("Không đồng ý"),
  consoleErrors
}));
await browser.close();
