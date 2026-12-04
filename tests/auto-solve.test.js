import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { getApiKey, groupExamFiles, loadSource, parseModelResponse } from "../scripts/auto-solve.js";

test("solver uses the Codex user environment key instead of a project .env file", () => {
  const previousKey = process.env.CODEX_GATEWAY_API_KEY;
  try {
    process.env.CODEX_GATEWAY_API_KEY = "test-agentrouter-token";
    assert.equal(getApiKey(), "test-agentrouter-token");
    delete process.env.CODEX_GATEWAY_API_KEY;
    assert.throws(getApiKey, /CODEX_GATEWAY_API_KEY/);
  } finally {
    if (previousKey === undefined) delete process.env.CODEX_GATEWAY_API_KEY;
    else process.env.CODEX_GATEWAY_API_KEY = previousKey;
  }
});

test("exam source files group into FE and PE papers", async () => {
  const sourceRoot = path.join(os.tmpdir(), "swe201c-source");
  const files = [
    path.join(sourceRoot, "FE SP22 HCM", "1.jpg"),
    path.join(sourceRoot, "FE SP22 HCM", "2.jpg"),
    path.join(sourceRoot, "Các dạng đề PE", "Final", "1.png"),
    path.join(sourceRoot, "Final Spring 2022 Multiple Choice", "1.jpg"),
    path.join(sourceRoot, "SWE201c SP26 B5 PE_01.webp"),
    path.join(sourceRoot, "SWE201c SP26 B5 PE_02.webp")
  ];

  const groups = await groupExamFiles(files, sourceRoot);
  const groupedPapers = groups
    .map(group => [group.exam_type, group.source, group.files.length])
    .sort((a, b) => a[1].localeCompare(b[1]));
  assert.deepEqual(groupedPapers, [
    ["FE", "FE SP22 HCM", 2],
    ["FE", "Final Spring 2022 Multiple Choice", 1],
    ["PE", "Các dạng đề PE/Final", 1],
    ["PE", "SWE201c SP26 B5 PE", 2]
  ].sort((a, b) => a[1].localeCompare(b[1])));
});

test("JPEG and PNG sources are encoded with the matching MIME type", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "swe201c-image-"));
  try {
    const imagePath = path.join(directory, "question.png");
    await writeFile(imagePath, Buffer.from([1, 2, 3]));
    const source = await loadSource(imagePath);
    assert.equal(source.imageUrl, `data:image/png;base64,${Buffer.from([1, 2, 3]).toString("base64")}`);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("extraction requires explanations and defaults missing confidence to low", () => {
  const valid = JSON.stringify({
    questions: [{
      text: "Sample prompt",
      options: ["A. first", "B. second"],
      answer: ["A", "B"],
      explanation: "The source supports both options."
    }]
  });
  const result = parseModelResponse(valid, "Sample PE", "page-1.png");
  assert.equal(result.questions[0].answer, "A, B");
  assert.equal(result.questions[0].confidence, "low");
  assert.equal(result.questions[0].source_page, "page-1.png");
  assert.throws(() => parseModelResponse(JSON.stringify({
    questions: [{ text: "Sample", options: ["A"], answer: "A" }]
  }), "Sample PE", "page-2.png"), /no explanation/);
});
