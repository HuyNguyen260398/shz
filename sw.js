// Service worker: lets the site be installed and opened without a network.
// Edit source/sw.js. scripts/build.py fills in the two lists and writes /sw.js.
'use strict';

// Page files with their SHA-256. All of them belong to one version and are saved together.
const SHELL = {
  "index.html": "GnPtDWU19Ib8k2ZoPioPKa7l7zH/1q5NO9TMpynseDc=",
  "manifest.webmanifest": "EzXwF0+Rx3LK1+0OIBiCa6i/3VreF3RoCJ643RGNn04=",
  "hsk1/index.html": "dIGxvrlFHIv7We7bcJUJWcLvJR402VURytLIqJQ/paE=",
  "logo/apple-touch-icon.png": "mB628j6/Q7GZF9IzARxbndy4YVpwue5ydbC2WnJfCQ0=",
  "logo/favicon-32.png": "1tcHji1Km5m8IQlr6GBAZddWKtCjKQd2+8FlSE64LdU=",
  "logo/icon-192.png": "jT4oMYbxp0F59jSsfDj3cnpAzVhJ43AaD2AZ+Z0LhPs=",
  "logo/icon-512.png": "v4ot48LotsbupxVUGmqmexTP/YvzJFqyP3tyGUo/BtY=",
  "logo/icon-maskable-512.png": "I2K9zx0D0HIh583KTPQts6W+cGU6CBt1v9XBWst3S8Q=",
  "logo/logo.svg": "MWtFPqxwJrojj41lmWmiscElBaxO1TpFxy84HnwE+pk=",
  "hsk1/css/style.css": "vzBIsO3/bGOAx4JtX7Yq2EwY94wzKKjCq6NLaOkmcp0=",
  "hsk1/js/app.js": "KgyjzBrS5phP5ahj4Clc9ZQIoih/BQGe3LNxTtfqCQo=",
  "hsk1/js/conversation.js": "V2Z9cwkmqtyyiKI9piz9I4vB3Dnj2PfCUSMrTfCOB+I=",
  "hsk1/js/listening.js": "ZvUiI60EvKLN2tLR1iu6+wOXp5QNK0QGDP/fjsW/HzE=",
  "hsk1/js/pinyin.js": "f25C3y8mCJCaZyCK6FXLb11c3k0ZPXk144vDiuz7nMA=",
  "hsk1/js/pwa.js": "uo0+PSFHS3qS9Npta+F+oIOEvHz8RSaQo9jYEqWru2k=",
  "hsk1/js/vocabulary.js": "okwM7Bspn7rOHl6Ldm2I67sxiOfeNg4mWFOKHahcIKE=",
  "hsk1/data/hinh.js": "qkQ3fzNDvpsTT6n0Mc+2G7Ar1yQfJLQHnyikR3P91SE=",
  "hsk1/data/tu-vung.json": "WwrYa23bzfDRWoj+iln1fTsgzUGPoSYLJvh+88n8iec=",
  "hsk1/data/hoi-thoai.json": "o1etpIENclNFMKW50wQ2UX9XDkio8pbchbKvEGFy1Lw=",
  "hsk1/data/pinyin.json": "Y9Ly4GJwcUZNb5o0GHCuH1+hlkQ5W0dbJdmvAV0/xiY=",
  "hsk1/data/bai-nghe.json": "eLxjHf0nX8OdE/0+FCZRCgEtLIDEi/LDNxorvGU3qwI="
};
// Recordings are saved after they are first played. A new hash drops that folder's saved files.
const AUDIO = {
  "am": "8d36c42d8d06",
  "tu": "6b648c0aa79a",
  "nghe": "d4722793cc0b"
};

const SHELL_CACHE = 'hsk-shell';
const BASE = new URL('./', self.location).href;
const keyOf = (path) => BASE + path + '?h=' + SHELL[path];
const audioCache = (folder) => 'hsk-am-' + folder + '-' + AUDIO[folder];

async function install() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(
    Object.keys(SHELL).map(async (path) => {
      const key = keyOf(path);
      if (await cache.match(key)) return; // Unchanged since the previous version.
      // The integrity check refuses a file from another deployment; the browser retries later.
      const response = await fetch(key, { cache: 'no-cache', integrity: 'sha256-' + SHELL[path] });
      if (!response.ok) throw new Error(path + ' (' + response.status + ')');
      await cache.put(key, response);
    }),
  );
}

async function activate() {
  const cache = await caches.open(SHELL_CACHE);
  const wanted = new Set(Object.keys(SHELL).map((path) => new URL(keyOf(path)).href));
  for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
  const keep = new Set([SHELL_CACHE, ...Object.keys(AUDIO).map(audioCache)]);
  for (const name of await caches.keys())
    if (name.startsWith('hsk-') && !keep.has(name)) await caches.delete(name);
  await self.clients.claim();
}

async function shell(path, request) {
  const cache = await caches.open(SHELL_CACHE);
  return (await cache.match(keyOf(path))) || fetch(request);
}

const saving = new Map();
function save(cache, url) {
  if (!saving.has(url)) {
    const job = fetch(url)
      .then((response) => response.status === 200 && cache.put(url, response))
      .catch(() => {}) // Offline or out of space: playback still uses the network.
      .finally(() => saving.delete(url));
    saving.set(url, job);
  }
  return saving.get(url);
}

// Safari only plays audio when a Range request gets a 206 answer.
async function slice(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range || '');
  if (!match || (!match[1] && !match[2])) return response;
  const blob = await response.blob();
  const size = blob.size;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
    },
  });
}

async function audio(event, folder, url) {
  const cache = await caches.open(audioCache(folder));
  const saved = await cache.match(url);
  if (saved) return slice(saved, event.request.headers.get('Range'));
  // Play from the network right away and save a whole copy beside it.
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(save(cache, url));
  return response;
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));
self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting();
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET' || !url.startsWith(BASE)) return;
  let path = url.slice(BASE.length);
  if (path === '' || path === 'hsk1/') path += 'index.html';
  if (Object.hasOwn(SHELL, path)) return event.respondWith(shell(path, request));
  const folder = /^hsk1\/([^/]+)\/[^/]+\.mp3$/.exec(path)?.[1];
  if (folder && Object.hasOwn(AUDIO, folder)) event.respondWith(audio(event, folder, url));
});
