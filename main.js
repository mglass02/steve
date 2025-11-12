// main.js
const { app, BrowserWindow, contextBridge, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec, spawn } = require('child_process');
const https = require('https');

const MODEL = 'phi3:mini';
const OLLAMA_PORT = 11434;

// ——— USER CONTEXT (injected into renderer) ———
const USER_CONTEXT = {
  currentTime: new Date().toLocaleString('en-US', {
    timeZone: 'America/New_York',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    timeZoneName: 'short'
  }),
  country: 'US'
};

// ——— PLATFORM-SPECIFIC ICON ———
function getPlatformIcon() {
  // Primary path (dev and local run)
  let iconPath = path.join(__dirname, 'icon.png');

  // In packaged apps, resources may move
  if (process.env.NODE_ENV === 'production' && !fs.existsSync(iconPath)) {
    iconPath = path.join(process.resourcesPath, 'icon.png');
  }

  // Create nativeImage to ensure Electron recognizes it properly
  return nativeImage.createFromPath(iconPath);
}

// ——— WINDOW CREATION ———
function createWindow() {
  const win = new BrowserWindow({
    width: 920,
    height: 720,
    title: 'steve',
    icon: getPlatformIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  });

  // macOS dock icon (important for development)
  if (process.platform === 'darwin') {
    app.dock.setIcon(getPlatformIcon());
  }

  win.removeMenu();
  win.loadFile('renderer/index.html');
  win.once('ready-to-show', () => win.show());
}

// ——— OLLAMA BOOTSTRAP ———
async function ensureOllama() {
  const binary = await findOllama();
  if (!binary) await installOllama();
  await startOllamaServer(binary);
  await ensureModel(MODEL);
}

async function findOllama() {
  return new Promise(resolve => {
    const paths = [
      '/usr/local/bin/ollama',
      '/opt/homebrew/bin/ollama',
      '/Applications/Ollama.app/Contents/MacOS/Ollama',
    ];
    for (const p of paths) if (fs.existsSync(p)) return resolve(p);
    exec('which ollama', (err, stdout) => resolve(!err ? stdout.trim() : null));
  });
}

function installOllama() {
  return new Promise((resolve, reject) => {
    const url = 'https://ollama.ai/download/Ollama-darwin.zip';
    const zipPath = path.join(app.getPath('downloads'), 'Ollama-darwin.zip');
    const file = fs.createWriteStream(zipPath);

    https.get(url, res => {
      if (res.statusCode !== 200) return reject(new Error('Download failed'));
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

function startOllamaServer(binary) {
  return new Promise(resolve => {
    exec(`curl -s http://127.0.0.1:${OLLAMA_PORT}`, err => {
      if (!err) return resolve(); // Already running
      console.log('[Steve] Starting Ollama server...');
      const proc = spawn(binary, ['serve'], { detached: true, stdio: 'ignore' });
      proc.unref();
      setTimeout(() => checkServer(resolve), 3000);
    });
  });
}

function checkServer(resolve) {
  exec(`curl -s http://127.0.0.1:${OLLAMA_PORT}/api/version`, err => {
    err ? setTimeout(() => checkServer(resolve), 2000) : resolve();
  });
}

function ensureModel(model) {
  return new Promise(resolve => {
    exec(`curl -s http://127.0.0.1:${OLLAMA_PORT}/api/tags`, (err, data) => {
      const modelName = model.split(':')[0];
      if (err || !data.includes(modelName)) {
        console.log(`[Steve] Pulling model: ${model}`);
        const pull = spawn('ollama', ['pull', model], { stdio: 'inherit' });
        pull.on('close', () => setTimeout(resolve, 2000));
      } else {
        resolve();
      }
    });
  });
}

// ——— PRELOAD: INJECT USER CONTEXT ———
const preloadPath = path.join(__dirname, 'preload.js');
const originalPreload = fs.readFileSync(preloadPath, 'utf8');

const injectedPreload = `
${originalPreload}

// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', ${JSON.stringify(USER_CONTEXT, null, 2)});
`;

fs.writeFileSync(preloadPath, injectedPreload);

// ——— APP LIFECYCLE ———
app.whenReady().then(async () => {
  await ensureOllama();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
