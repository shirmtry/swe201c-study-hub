const { app, BrowserWindow, Menu, shell, dialog } = require("electron");
const path = require("node:path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 390,
    minHeight: 600,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(`file://${__dirname.replace(/\\/g, "/")}`) && !url.startsWith("file:///")) {
      event.preventDefault();
    }
  });

  mainWindow.loadFile(path.join(__dirname, "..", "index.html")).catch(error => {
    dialog.showErrorBox("SWE201c could not start", error.message);
  });

  mainWindow.on("closed", () => { mainWindow = null; });
}

function createMenu() {
  const template = [
    {
      label: "File",
      submenu: [
        { label: "Export study backup", click: () => mainWindow?.webContents.executeJavaScript("location.hash='#dashboard'; setTimeout(()=>document.querySelector('#export-progress')?.click(), 150)") },
        { type: "separator" },
        { role: "quit" }
      ]
    },
    { role: "editMenu" },
    { role: "viewMenu" },
    {
      label: "Help",
      submenu: [
        { label: "Source repository", click: () => shell.openExternal("https://github.com/minhmchn/SWE201c") },
        { label: "Project repository", click: () => shell.openExternal("https://github.com/shirmtry/swe201c-study-hub") },
        { label: "About", click: () => dialog.showMessageBox(mainWindow, { type: "info", title: "About SWE201c Study Hub", message: "SWE201c Study Hub", detail: `Version ${app.getVersion()}\nOffline educational application` }) }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  createWindow();
  createMenu();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
