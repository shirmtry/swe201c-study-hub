import { app, BrowserWindow, globalShortcut, ipcMain, Menu, shell, dialog } from "electron";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "../server.js";

const directory = path.dirname(fileURLToPath(import.meta.url));
let mainWindow;
let server;
let serverPort = 3000;

async function startBackend() {
  dotenv.config({ path: path.join(path.dirname(app.getPath("exe")), ".env") });
  server = createApp().listen(serverPort, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", async error => {
      if (error.code !== "EADDRINUSE") return reject(error);
      try {
        const response = await fetch(`http://127.0.0.1:${serverPort}/api/health`);
        if (!response.ok) throw new Error("Port 3000 is already in use by another application.");
        server = null;
        resolve();
      } catch {
        reject(new Error("Port 3000 is in use. Stop the other service and restart the desktop app."));
      }
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 390,
    minHeight: 600,
    show: false,
    frame: false,
    alwaysOnTop: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(directory, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (url !== `http://127.0.0.1:${serverPort}/` &&
        url !== `http://127.0.0.1:${serverPort}/index.html` &&
        !url.startsWith(`http://127.0.0.1:${serverPort}/`)) event.preventDefault();
  });

  mainWindow.loadURL(`http://127.0.0.1:${serverPort}`).catch(error => {
    dialog.showErrorBox("SWE201c could not start", error.message);
  });
  mainWindow.on("closed", () => { mainWindow = null; });
}

function registerShortcuts() {
  const hideRegistered = globalShortcut.register("CommandOrControl+Shift+H", () => {
    if (!mainWindow) return;
    if (mainWindow.isVisible()) mainWindow.hide();
    else mainWindow.show();
  });
  const solveRegistered = globalShortcut.register("CommandOrControl+Shift+A", () => {
    mainWindow?.webContents.send("solve-current-image");
  });
  if (!hideRegistered) console.warn("Could not register CommandOrControl+Shift+H.");
  if (!solveRegistered) console.warn("Could not register CommandOrControl+Shift+A.");
}

ipcMain.on("window:minimize", () => mainWindow?.minimize());
ipcMain.on("window:close", () => mainWindow?.close());

app.whenReady().then(async () => {
  try {
    await startBackend();
    createWindow();
    Menu.setApplicationMenu(null);
    registerShortcuts();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  } catch (error) {
    dialog.showErrorBox("SWE201c could not start", error.message);
    app.quit();
  }
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
  server?.close();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
