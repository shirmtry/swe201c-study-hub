import express from "express";
import path from "node:path";
import { access } from "node:fs/promises";

const directory = path.resolve(process.cwd(), "dist");
await access(path.join(directory, "index.html"));

const app = express();
app.use(express.static(directory, { dotfiles: "deny" }));

const port = Number(process.env.PORT) || 4173;
app.listen(port, "127.0.0.1", () => {
  console.log(`SWE201c Study Hub preview: http://127.0.0.1:${port}`);
});
