const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("pbdDesktop", {
  authStatus: () => ipcRenderer.invoke("pbd:auth-status"),
  bootstrap: (credentials) => ipcRenderer.invoke("pbd:bootstrap", credentials),
  login: (credentials) => ipcRenderer.invoke("pbd:login", credentials),
  logout: () => ipcRenderer.invoke("pbd:logout"),
  loadState: () => ipcRenderer.invoke("pbd:load-state"),
  saveState: (state, version) => ipcRenderer.invoke("pbd:save-state", state, version),
  getAppInfo: () => ipcRenderer.invoke("pbd:app-info"),
  getNetworkConfig: () => ipcRenderer.invoke("pbd:network-config"),
  configureNetwork: (config) => ipcRenderer.invoke("pbd:configure-network", config),
  usersList: () => ipcRenderer.invoke("pbd:users-list"),
  auditList: () => ipcRenderer.invoke("pbd:audit-list"),
  createUser: (user) => ipcRenderer.invoke("pbd:user-create", user),
  setUserActive: (args) => ipcRenderer.invoke("pbd:user-set-active", args),
  resetUserPassword: (args) => ipcRenderer.invoke("pbd:user-reset-password", args),
  deleteRaporData: (options) => ipcRenderer.invoke("pbd:delete-rapor-data", options),
  backup: () => ipcRenderer.invoke("pbd:backup"),
  restore: () => ipcRenderer.invoke("pbd:restore"),
  setAutoBackup: (settings) => ipcRenderer.invoke("pbd:auto-backup-settings", settings)
});
