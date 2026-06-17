const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petAPI', {
  // 窗口拖拽
  dragWindow: (deltaX, deltaY) => ipcRenderer.send('window-drag', { deltaX, deltaY }),

  // 获取屏幕尺寸
  getScreenSize: () => ipcRenderer.sendSync('get-screen-size'),

  // 获取/设置窗口位置
  getWindowPosition: () => ipcRenderer.sendSync('get-window-position'),
  setWindowPosition: (x, y) => ipcRenderer.send('set-window-position', { x, y }),

  // 设置窗口大小
  setWindowSize: (width, height) => ipcRenderer.send('set-window-size', { width, height }),

  // 获取资源路径
  getAssetPath: (filename) => ipcRenderer.sendSync('get-asset-path', filename),

  // 监听来自主进程的事件
  onSetMood: (callback) => ipcRenderer.on('set-mood', (event, mood) => callback(mood)),
  onToggleWalk: (callback) => ipcRenderer.on('toggle-walk', () => callback()),
  onSettingsUpdated: (callback) => ipcRenderer.on('settings-updated', (event, settings) => callback(settings)),

  // 设置窗口
  closeSettings: () => ipcRenderer.send('close-settings'),
  updateSettings: (settings) => ipcRenderer.send('update-settings', settings),
  getSettings: () => ipcRenderer.sendSync('get-settings'),

  // Context Menu
  showContextMenu: () => ipcRenderer.send('show-context-menu'),
  onActionPet: (callback) => ipcRenderer.on('action-pet', () => callback()),
  onActionFeed: (callback) => ipcRenderer.on('action-feed', (event, foodName) => callback(foodName)),
  onActionPlay: (callback) => ipcRenderer.on('action-play', () => callback()),
  onActionWalk: (callback) => ipcRenderer.on('action-walk', () => callback()),
  onActionMood: (callback) => ipcRenderer.on('action-mood', (event, mood) => callback(mood)),
  onActionResetPosition: (callback) => ipcRenderer.on('action-reset-position', () => callback()),
  onActionGameRPS: (callback) => ipcRenderer.on('action-game-rps', () => callback()),
  onActionGameFortune: (callback) => ipcRenderer.on('action-game-fortune', () => callback()),
  onActionGameChase: (callback) => ipcRenderer.on('action-game-chase', () => callback()),
  onActionGameCatch: (callback) => ipcRenderer.on('action-game-catch', () => callback()),
  onActionSing: (callback) => ipcRenderer.on('action-sing', (event, songFile) => callback(songFile)),
  onActionStopSing: (callback) => ipcRenderer.on('action-stop-sing', () => callback()),

  // New Game APIs
  getCursorPosition: () => ipcRenderer.sendSync('get-cursor-position'),
  getPetBounds: () => ipcRenderer.sendSync('get-pet-bounds'),
  createOverlay: () => ipcRenderer.send('create-overlay'),
  closeOverlay: () => ipcRenderer.send('close-overlay'),
  sendCatchEvent: (data) => ipcRenderer.send('send-catch-event', data),
  onCatchEvent: (callback) => ipcRenderer.on('catch-event', (event, data) => callback(data)),
});
