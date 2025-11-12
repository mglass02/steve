












// preload.js
const { contextBridge } = require('electron');

const MODEL = 'phi3:mini';  // Fast, capable, offline

contextBridge.exposeInMainWorld('steveAPI', {
  generate: async (prompt) => {
    try {
      const res = await fetch('http://127.0.0.1:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          model: MODEL, 
          prompt, 
          stream: false 
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Server error: ${res.status} – ${text}`);
      }

      const json = await res.json();
      return json.response?.trim() || '';
    } catch (e) {
      if (e.message.includes('ECONNREFUSED')) {
        throw new Error('Steve is starting up. Please wait 30–60 seconds and try again.');
      }
      throw e;
    }
  }
});

console.log('[Preload] Steve API ready (model: phi3:mini)');

// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Tuesday, November 11, 2025 at 4:19:42 PM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Tuesday, November 11, 2025 at 6:10:05 PM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Tuesday, November 11, 2025 at 6:11:39 PM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:12:03 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:13:35 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:35:06 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:37:43 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:40:04 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:41:57 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 10:53:47 AM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 6:18:11 PM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 6:21:55 PM EST",
  "country": "US"
});


// === INJECTED: USER CONTEXT ===
contextBridge.exposeInMainWorld('userContext', {
  "currentTime": "Wednesday, November 12, 2025 at 6:23:35 PM EST",
  "country": "US"
});
