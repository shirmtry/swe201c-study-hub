import dotenv from "dotenv";
import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(root, ".env") });

const imageDirectory = process.env.VERCEL ? path.join(root, "dist", "images") : root;
const allowedImageTypes = new Set(["image/webp", "image/png", "image/jpeg"]);
const prompt = "Bạn là chuyên gia giải đề SWE201c. Hãy đọc ảnh đề thi này và trích xuất đáp án chính xác. Chỉ trả về JSON array các đáp án (ví dụ: ['A', 'B', 'AB', 'C']), không giải thích dài dòng.";

class RequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function getAgentRouterApiKey() {
  const apiKey = process.env.CODEX_GATEWAY_API_KEY?.trim() || process.env.AGENT_ROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Thiếu API key. Hãy cấu hình CODEX_GATEWAY_API_KEY trong Windows user environment hoặc AGENT_ROUTER_API_KEY cho bản desktop cục bộ.");
  }
  return apiKey;
}

function getOpenAIClient() {
  const apiKey = getAgentRouterApiKey();
  return new OpenAI({
    baseURL: "https://agentrouter.org/v1",
    apiKey
  });
}

async function getImageDataUrl(imageUrl, imageBase64, request) {
  if (typeof imageBase64 === "string") {
    const match = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/.exec(imageBase64);
    if (!match || !allowedImageTypes.has(match[1])) {
      throw new RequestError("imageBase64 phải là data URL hợp lệ của ảnh WebP, PNG hoặc JPEG.");
    }
    if (Buffer.byteLength(match[2], "base64") > 10 * 1024 * 1024) {
      throw new RequestError("Ảnh vượt quá giới hạn 10 MB.");
    }
    return imageBase64;
  }

  if (typeof imageUrl !== "string" || !imageUrl.trim()) {
    throw new RequestError("Cần cung cấp imageUrl hoặc imageBase64.");
  }

  let parsedUrl;
  const requestOrigin = typeof request.get === "function"
    ? `${request.protocol}://${request.get("host")}`
    : new URL(request.url).origin;
  try {
    parsedUrl = new URL(imageUrl, requestOrigin);
  } catch {
    throw new RequestError("imageUrl không hợp lệ.");
  }
  const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(parsedUrl.hostname);
  if ((!isLocalHost && parsedUrl.origin !== requestOrigin) ||
      parsedUrl.pathname.split("/").length !== 3 ||
      parsedUrl.pathname.split("/")[1] !== "images") {
    throw new RequestError("Chỉ chấp nhận ảnh trong thư mục images của ứng dụng.");
  }

  const filename = decodeURIComponent(parsedUrl.pathname.split("/")[2]);
  if (path.basename(filename) !== filename || path.extname(filename).toLowerCase() !== ".webp") {
    throw new RequestError("Tên ảnh không hợp lệ.");
  }
  const imagePath = path.join(imageDirectory, filename);
  let image;
  try {
    image = await readFile(imagePath);
  } catch (error) {
    if (error.code === "ENOENT") throw new RequestError("Không tìm thấy ảnh được yêu cầu.", 404);
    throw error;
  }
  if (image.length > 10 * 1024 * 1024) throw new RequestError("Ảnh vượt quá giới hạn 10 MB.");
  return `data:image/webp;base64,${image.toString("base64")}`;
}

export function parseAnswers(content) {
  if (typeof content !== "string") throw new Error("AI không trả về nội dung đáp án.");
  const cleaned = content.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
  const answers = JSON.parse(cleaned);
  if (!Array.isArray(answers) || answers.some(answer => typeof answer !== "string" || !answer.trim())) {
    throw new Error("Định dạng đáp án từ AI không hợp lệ.");
  }
  return answers.map(answer => answer.trim());
}

export async function listImages() {
  return (await readdir(imageDirectory))
    .filter(filename => path.extname(filename).toLowerCase() === ".webp")
    .sort((a, b) => a.localeCompare(b));
}

export async function solveImage(imageUrl, imageBase64, request) {
  const imageDataUrl = await getImageDataUrl(imageUrl, imageBase64, request);
  const openai = getOpenAIClient();
  const completion = await openai.chat.completions.create({
    model: "gpt-6.2-sol",
    messages: [{
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageDataUrl } }
      ]
    }]
  });
  return parseAnswers(completion.choices[0]?.message?.content);
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/", (_request, response) => response.sendFile(path.join(root, "index.html")));
  app.get("/index.html", (_request, response) => response.sendFile(path.join(root, "index.html")));
  app.get("/styles.css", (_request, response) => response.sendFile(path.join(root, "styles.css")));
  app.get("/app.js", (_request, response) => response.sendFile(path.join(root, "app.js")));
  app.use("/data", express.static(path.join(root, "data"), { dotfiles: "deny", index: false }));
  app.use("/vendor", express.static(path.join(root, "vendor"), { dotfiles: "deny", index: false }));
  app.get("/api/health", (_request, response) => response.json({ status: "ok" }));

  app.get("/exam-sources/:examId/:filename", async (request, response, next) => {
    try {
      const { examId, filename } = request.params;
      if (!/^[a-zA-Z0-9._-]+$/.test(examId) || path.basename(filename) !== filename ||
          !/\.(png|jpe?g|webp)$/i.test(filename)) {
        return response.status(400).json({ error: "Đường dẫn ảnh đề không hợp lệ." });
      }
      const dataRoot = process.env.VERCEL ? path.join(root, "dist", "data") : path.join(root, "data");
      const exam = JSON.parse(await readFile(path.join(dataRoot, "exams", `${examId}.json`), "utf8"));
      if (exam.examId !== examId || !Array.isArray(exam.sourceFiles) || !exam.sourceFiles.includes(filename)) {
        return response.sendStatus(404);
      }
      const imageRoot = process.env.VERCEL
        ? path.join(root, "dist", "exam-sources", examId)
        : path.resolve(root, String(exam.sourceDirectory || ""));
      const relativeRoot = path.relative(root, imageRoot);
      if (relativeRoot.startsWith("..") || path.isAbsolute(relativeRoot)) {
        return response.status(400).json({ error: "Thư mục ảnh đề không hợp lệ." });
      }
      const imagePath = path.join(imageRoot, filename);
      const imageInfo = await stat(imagePath);
      if (!imageInfo.isFile()) return response.sendStatus(404);
      return response.sendFile(imagePath);
    } catch (error) {
      if (error.code === "ENOENT") return response.sendStatus(404);
      return next(error);
    }
  });

  app.get("/images/:filename", async (request, response, next) => {
    try {
      const { filename } = request.params;
      if (path.basename(filename) !== filename || path.extname(filename).toLowerCase() !== ".webp") {
        return response.status(400).json({ error: "Tên ảnh không hợp lệ." });
      }
      const imagePath = path.join(imageDirectory, filename);
      const imageInfo = await stat(imagePath);
      if (!imageInfo.isFile()) return response.sendStatus(404);
      return response.sendFile(imagePath);
    } catch (error) {
      if (error.code === "ENOENT") return response.sendStatus(404);
      return next(error);
    }
  });

  app.get("/api/images", async (_request, response, next) => {
    try {
      response.json(await listImages());
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/solve", async (request, response) => {
    try {
      const { imageUrl, imageBase64 } = request.body ?? {};
      response.json({ answers: await solveImage(imageUrl, imageBase64, request) });
    } catch (error) {
      const status = Number.isInteger(error.status) ? error.status : error instanceof SyntaxError ? 502 : 500;
      console.error("Image analysis failed:", error.message);
      response.status(status).json({ error: error.message || "Không thể phân tích ảnh." });
    }
  });

  app.use((error, _request, response, _next) => {
    console.error("Request failed:", error.message);
    const status = error.status === 413 || error.status === 400 ? error.status : 500;
    const message = status === 413
      ? "Dữ liệu ảnh vượt quá giới hạn cho phép."
      : status === 400 ? "JSON request không hợp lệ." : "Lỗi máy chủ.";
    response.status(status).json({ error: message });
  });

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, "127.0.0.1", () => {
    console.log(`SWE201c Study Hub: http://localhost:${port}`);
  });
}
