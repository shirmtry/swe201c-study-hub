const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("sweDesktop", {
  platform: "electron",
  onSolveShortcut(callback) {
    if (typeof callback !== "function") throw new TypeError("Shortcut callback must be a function.");
    const listener = () => callback();
    ipcRenderer.on("solve-current-image", listener);
    return () => ipcRenderer.removeListener("solve-current-image", listener);
  },
  minimize() {
    ipcRenderer.send("window:minimize");
  },
  close() {
    ipcRenderer.send("window:close");
  }
});
