const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

// 防止多开
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

// 禁用硬件加速以修复 Windows 透明窗口白框/闪烁问题
app.disableHardwareAcceleration();

let mainWindow = null;
let tray = null;
let settingsWindow = null;
let overlayWindow = null;

let globalSettings = {
  alwaysOnTop: true,
  petSize: 1,
  walkSpeed: 2,
  chatFrequency: 30000
};

function getAssetPath(...paths) {
  return path.join(__dirname, 'assets', ...paths);
}

function createMainWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    title: '\u200B',
    width: 200,
    height: 200,
    minWidth: 200,
    maxWidth: 200,
    minHeight: 200,
    maxHeight: 200,
    x: screenWidth - 235,
    y: screenHeight - 220,
    transparent: true,
    backgroundColor: '#00000000',
    frame: false,
    thickFrame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 让窗口可以点击穿透透明区域
  mainWindow.setIgnoreMouseEvents(false);

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 开发模式打开DevTools
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
}

function createSettingsWindow() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 450,
    height: 550,
    minWidth: 450,
    maxWidth: 450,
    minHeight: 550,
    maxHeight: 550,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    thickFrame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWindow.loadFile(path.join(__dirname, 'renderer', 'settings.html'));

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

function createTray() {
  const iconPath = getAssetPath('tray_icon.png');
  let trayIcon = nativeImage.createFromPath(iconPath);

  tray = new Tray(trayIcon);
  tray.setToolTip('\u200B');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '🏠 显示小宝',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: '😊 切换状态',
      submenu: [
        {
          label: '😊 开心',
          click: () => mainWindow?.webContents.send('set-mood', 'happy'),
        },
        {
          label: '😴 困困',
          click: () => mainWindow?.webContents.send('set-mood', 'sleepy'),
        },
        {
          label: '💕 喜欢你',
          click: () => mainWindow?.webContents.send('set-mood', 'love'),
        },
        {
          label: '🤔 思考中',
          click: () => mainWindow?.webContents.send('set-mood', 'thinking'),
        },
        {
          label: '😌 平静',
          click: () => mainWindow?.webContents.send('set-mood', 'idle'),
        },
        {
          label: '😑 无聊',
          click: () => mainWindow?.webContents.send('set-mood', 'bored'),
        },

        {
          label: '😠 生气',
          click: () => mainWindow?.webContents.send('set-mood', 'sad'),
        },
      ],
    },
    {
      label: '🚶 散步模式',
      click: () => mainWindow?.webContents.send('toggle-walk'),
    },
    { type: 'separator' },
    { label: '🍰 喂食', submenu: [
        { label: '🍰 小蛋糕', click: () => mainWindow?.webContents.send('action-feed', '小蛋糕') },
        { label: '🍝 火鸡面', click: () => mainWindow?.webContents.send('action-feed', '火鸡面') },
        { label: '🌶️ 辣条', click: () => mainWindow?.webContents.send('action-feed', '辣条') },
        { label: '🧋 奶茶', click: () => mainWindow?.webContents.send('action-feed', '奶茶') },
        { label: '🍜 螺蛳粉', click: () => mainWindow?.webContents.send('action-feed', '螺蛳粉') },
        { label: '🍦 雪糕', click: () => mainWindow?.webContents.send('action-feed', '雪糕') },
    ]},
    { label: '🎮 玩耍', submenu: [
      { label: '✌️ 石头剪刀布', click: () => mainWindow?.webContents.send('action-game-rps') },
      { label: '🔮 每日抽签', click: () => mainWindow?.webContents.send('action-game-fortune') },
      { label: '🖱️ 抓抓乐', click: () => mainWindow?.webContents.send('action-game-chase') },
      { label: '🎈 接金币', click: () => mainWindow?.webContents.send('action-game-catch') }
    ]},
    { label: '🚶 散步', click: () => mainWindow?.webContents.send('action-walk') },
    {
      label: '⚙️ 设置',
      click: () => createSettingsWindow(),
    },
    {
      label: '📌 置顶切换',
      click: () => {
        if (mainWindow) {
          const isOnTop = mainWindow.isAlwaysOnTop();
          mainWindow.setAlwaysOnTop(!isOnTop);
        }
      },
    },
    { type: 'separator' },
    {
      label: '❌ 退出',
      click: () => {
        app.isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// IPC handlers
ipcMain.on('window-drag', (event, { deltaX, deltaY }) => {
  if (mainWindow) {
    const [x, y] = mainWindow.getPosition();
    mainWindow.setPosition(x + deltaX, y + deltaY);
  }
});

ipcMain.on('get-screen-size', (event) => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  event.returnValue = { width, height };
});

ipcMain.on('set-window-size', (event, { width, height }) => {
  if (mainWindow) {
    mainWindow.setSize(width, height);
  }
});

ipcMain.on('get-window-position', (event) => {
  if (mainWindow) {
    const [x, y] = mainWindow.getPosition();
    event.returnValue = { x, y };
  }
});

ipcMain.on('set-window-position', (event, { x, y }) => {
  if (mainWindow) {
    mainWindow.setPosition(Math.round(x), Math.round(y));
  }
});

ipcMain.on('close-settings', () => {
  if (settingsWindow) {
    settingsWindow.close();
  }
});

ipcMain.on('update-settings', (event, settings) => {
  globalSettings = settings;
  if (mainWindow) {
    mainWindow.webContents.send('settings-updated', settings);
    mainWindow.setAlwaysOnTop(settings.alwaysOnTop);
  }
});

ipcMain.on('get-settings', (event) => {
  event.returnValue = globalSettings;
});

ipcMain.on('get-asset-path', (event, filename) => {
  event.returnValue = getAssetPath(filename);
});

ipcMain.on('get-cursor-position', (event) => {
  event.returnValue = screen.getCursorScreenPoint();
});

ipcMain.on('get-pet-bounds', (event) => {
  event.returnValue = mainWindow ? mainWindow.getBounds() : null;
});

ipcMain.on('create-overlay', () => {
  if (overlayWindow) return;
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  overlayWindow = new BrowserWindow({
    width, height,
    x: 0, y: 0,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  overlayWindow.loadFile(path.join(__dirname, 'renderer', 'overlay.html'));
  overlayWindow.on('closed', () => { overlayWindow = null; });
});

ipcMain.on('close-overlay', () => {
  if (overlayWindow) overlayWindow.close();
});

ipcMain.on('send-catch-event', (event, data) => {
  if (mainWindow) {
    mainWindow.webContents.send('catch-event', data);
  }
});

ipcMain.on('show-context-menu', (event) => {
  const currentHour = new Date().getHours();
  const isNight = currentHour >= 22 || currentHour < 6;

  const template = [
    { label: '🤚 摸摸头', click: () => event.sender.send('action-pet') },
    { 
      label: '🍰 喂食', 
      submenu: [
        { label: '🍰 小蛋糕', click: () => event.sender.send('action-feed', '小蛋糕') },
        { label: '🍝 火鸡面', click: () => event.sender.send('action-feed', '火鸡面') },
        { label: '🌶️ 辣条', click: () => event.sender.send('action-feed', '辣条') },
        { label: '🧋 奶茶', click: () => event.sender.send('action-feed', '奶茶') },
        { label: '🍜 螺蛳粉', click: () => event.sender.send('action-feed', '螺蛳粉') },
        { label: '🍦 雪糕', click: () => event.sender.send('action-feed', '雪糕') },
    ]},
    { label: '🎮 玩耍', submenu: [
      { label: '✌️ 石头剪刀布', click: () => event.sender.send('action-game-rps') },
      { label: '🔮 每日抽签', click: () => event.sender.send('action-game-fortune') },
      { label: '🖱️ 抓抓乐', click: () => event.sender.send('action-game-chase') },
      { label: '🎈 接金币', click: () => event.sender.send('action-game-catch') }
    ]},
    { label: '🚶 散步', click: () => event.sender.send('action-walk') },
    (() => {
      const audioDir = getAssetPath('audio');
      const supportedExts = ['.mp3', '.wav', '.ogg', '.m4a', '.flac'];
      let songItems = [];
      try {
        const files = fs.readdirSync(audioDir);
        songItems = files
          .filter(f => supportedExts.includes(path.extname(f).toLowerCase()))
          .map(f => ({
            label: `♪ ${f.replace(/\.[^.]+$/, '')}`,
            click: () => event.sender.send('action-sing', f)
          }));
      } catch (e) { /* audio 文件夹不存在则忽略 */ }
      if (songItems.length === 0) {
        songItems = [{ label: '（还没有歌曲哦~）', enabled: false }];
      }
      songItems.push({ type: 'separator' });
      songItems.push({ label: '⏹ 停止播放', click: () => event.sender.send('action-stop-sing') });
      return { label: '🎵 唱歌', submenu: songItems };
    })(),
    { type: 'separator' },
    {
      label: '状态',
      submenu: [
        { label: '😊 开心', enabled: !isNight, click: () => event.sender.send('action-mood', 'happy') },
        { label: '😴 困困', click: () => event.sender.send('action-mood', 'sleepy') },
        { label: '💕 喜欢你', enabled: !isNight, click: () => event.sender.send('action-mood', 'love') },
        { label: '🤔 思考中', enabled: !isNight, click: () => event.sender.send('action-mood', 'thinking') },
        { label: '😑 无聊', enabled: !isNight, click: () => event.sender.send('action-mood', 'bored') },
        { label: '😠 生气', enabled: !isNight, click: () => event.sender.send('action-mood', 'sad') }
      ]
    },
    { type: 'separator' },
    { label: '📍 回到原位', click: () => event.sender.send('action-reset-position') },
    { type: 'separator' },
    { label: '🙈 暂时隐藏', click: () => { if (mainWindow) mainWindow.hide(); } },
    { label: '❌ 退出', click: () => { app.isQuitting = true; app.quit(); } }
  ];
  const menu = Menu.buildFromTemplate(template);
  menu.popup({ window: BrowserWindow.fromWebContents(event.sender) });
});

// 应用准备好后创建窗口
app.whenReady().then(() => {
  createMainWindow();
  createTray();
});

app.on('window-all-closed', () => {
  // 不退出，保持在托盘
});

app.on('activate', () => {
  if (mainWindow === null) {
    createMainWindow();
  }
});

// 第二个实例尝试启动时，显示主窗口
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
});
