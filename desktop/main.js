/* PHSS desktop app: the school's Library and Staff Records in their own window.
   It shows the live website, so every update to the site appears here automatically. */
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

const HOME = process.env.PHSS_START_URL || 'https://phss-school.in/app/';
const ORIGIN = new URL(HOME).origin;
const ALLOWED_HOSTS = [new URL(HOME).host, 'phss-school.in', 'www.phss-school.in'];
const SUPABASE = /\.supabase\.co$/;
let win = null;

function inApp(url) {
  try { const u = new URL(url); return ALLOWED_HOSTS.includes(u.host) || u.protocol === 'file:'; } catch (e) { return false; }
}
function go(p) { if (win) win.loadURL(new URL(p, ORIGIN + '/').href); }

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 820, minHeight: 600, show: false, title: 'PHSS',
    backgroundColor: '#13213F', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.on('page-title-updated', (e, t) => { e.preventDefault(); win.setTitle(t && t !== 'PHSS' ? 'PHSS · ' + t : 'PHSS'); });
  // Stay inside the school's site; open anything else in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (inApp(url)) { win.loadURL(url); } else if (/^https?:/i.test(url)) { shell.openExternal(url); }
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!inApp(url)) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'), { query: { retry: HOME } });
  });
  win.on('closed', () => { win = null; });
  win.loadURL(HOME);
}

function buildMenu() {
  const t = [
    { label: 'PHSS', submenu: [
      { label: 'Home', accelerator: 'CmdOrCtrl+H', click: () => win && win.loadURL(HOME) },
      { label: 'Library', accelerator: 'CmdOrCtrl+1', click: () => go('/') },
      { label: 'Staff Records', accelerator: 'CmdOrCtrl+2', click: () => go('/management/') },
      { type: 'separator' },
      { label: 'Reload', accelerator: 'F5', click: () => win && win.webContents.reload() },
      { label: 'Print…', accelerator: 'CmdOrCtrl+P', click: () => win && win.webContents.print() },
      { type: 'separator' },
      { role: 'quit', label: 'Exit' }
    ] },
    { label: 'View', submenu: [
      { role: 'resetZoom', label: 'Actual size' }, { role: 'zoomIn', label: 'Zoom in' }, { role: 'zoomOut', label: 'Zoom out' },
      { type: 'separator' }, { role: 'togglefullscreen', label: 'Full screen' }
    ] },
    { label: 'Help', submenu: [
      { label: 'About PHSS desktop ' + app.getVersion(), click: () => require('electron').dialog.showMessageBox(win, { type: 'info', title: 'PHSS', message: 'PHSS desktop ' + app.getVersion(), detail: 'Pallapatti Higher Secondary School\nLibrary and Staff Records\nDeveloped by ACS DEVELOPMENT\n\nThis app shows ' + ORIGIN + ' and needs an internet connection.' }) }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(t));
}

if (!app.requestSingleInstanceLock()) { app.quit(); }
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    // No camera, microphone, location, etc.
    session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(false));
    buildMenu(); createWindow();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on('window-all-closed', () => app.quit());
}
