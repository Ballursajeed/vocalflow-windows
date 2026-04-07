const { app, BrowserWindow, Tray, Menu, globalShortcut, clipboard, ipcMain } = require('electron');
const path = require('path');
const config = require('./config');
const axios = require('axios');

let tray = null;
let window = null;
let isRecording = false;

function createWindow() {
  window = new BrowserWindow({
    width: 400,
    height: 600,
    show: false,
    frame: false,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  window.loadFile(path.join(__dirname, 'index.html'));

  window.on('blur', () => {
    window.hide();
  });

  



}

function createTray() {
  tray = new Tray(path.join(__dirname, 'assets/icon.png'));
  
  tray.setToolTip('VocalFlow');
  
  tray.on('click', () => {
    if (window.isVisible()) {
      window.hide();
    } else {
      const bounds = tray.getBounds();
      window.setPosition(bounds.x, bounds.y);
      window.show();
    }
  });
}

// Fetch Deepgram balance
async function getDeepgramBalance() {
  try {
    const res = await axios.get('https://api.deepgram.com/v1/projects', {
      headers: { Authorization: `Token ${config.DEEPGRAM_API_KEY}` }
    });
    const project = res.data.projects[0];
    if (!project) return 'N/A';
    // Free tier doesn't expose balance — show connected status
    return 'Connected';
  } catch (err) {
    console.error('Deepgram error:', err.message);
    return 'N/A';
  }
}

// Fetch Groq balance
async function getGroqBalance() {
  try {
    const res = await axios.get('https://api.groq.com/openai/v1/organizations/me/usage/spend', {
      headers: { Authorization: `Bearer ${config.GROQ_API_KEY}` }
    });
    return res.data?.total_spend?.toFixed(2) || '0.00';
  } catch {
    return 'Free tier';
  }
}

ipcMain.handle('get-balances', async () => {
  const [deepgram, groq] = await Promise.all([getDeepgramBalance(), getGroqBalance()]);
  return { deepgram, groq };
});

ipcMain.handle('get-config', () => {
  return {
    deepgramKey: config.DEEPGRAM_API_KEY,
    groqKey: config.GROQ_API_KEY,
  };
});

ipcMain.on('recording-status', (event, status) => {
  isRecording = status;
  tray.setToolTip(isRecording ? '🔴 VocalFlow - Recording...' : 'VocalFlow');
});

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', (e) => {
  e.preventDefault();
});