const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("sweDesktop", {
  platform: "electron",
  version: process.versions.electron
});
