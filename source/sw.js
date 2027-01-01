// Service worker: lets the site be installed and opened without a network.
// Edit source/sw.js. scripts/build.py fills in the two lists and writes /sw.js.
'use strict';

// Page files with their SHA-256. All of them belong to one version and are saved together.
const SHELL = __SHELL__;
// Recordings are saved after they are first played. A new hash drops that folder's saved files.
const AUDIO = __AUDIO__;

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
