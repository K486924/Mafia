/* Mafia offline app-shell cache. Bump CACHE_NAME when changing assets or strategy. */
'use strict';

const CACHE_NAME = 'mafia-shell-v23-3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];
const GAME_ASSETS = [
  ...CORE_ASSETS,
  './sw.js',
  './bot-engine.js',
  './bot-brain/knowledge.js',
  './bot-brain/individual/brain-registry.js',
  './bot-brain/relationships.js',
  './bot-brain/role-knowledge.js',
  './bot-brain/bot-brain.js',
  './frames/Bronze.png',
  './frames/Silver.png',
  './frames/Crimson.png',
  './frames/Emerald.png',
  './frames/Violet.png',
  './frames/Royal.png',
  './frames/Obsidian.png',
  './frames/Legend.png',
  './frames/loner.png',
  './frames/mentalist.png',
  './frames/fool.png',
  './audio/bgm.mp3',
  './audio/MFA.mp3',
  './audio/JFA.mp3',
  './audio/loner.mp3',
  './audio/civilianwin.mp3',
  './audio/jesterwin.mp3',
  './audio/mafiawin.mp3',
  './voiclines/dmr1.mp3',
  './voiclines/tir1.mp3',
  './voiclines/jr1.mp3',
  './voiclines/granny1.mp3',
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',
  'https://cdn.jsdelivr.net/npm/tone@15.1.22/build/Tone.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('mafia-shell-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  const port = event.ports && event.ports[0];
  const reply = data => { try { if (port) port.postMessage(data); } catch (e) {} };
  if (!event.data || !['GET_GAME_ASSET_STATUS','CACHE_GAME_ASSETS','REFRESH_GAME_ASSETS'].includes(event.data.type)) return;

  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (event.data.type === 'GET_GAME_ASSET_STATUS') {
      const missing = [];
      for (const url of GAME_ASSETS) if (!await cache.match(url)) missing.push(url);
      reply({ type:'status', total:GAME_ASSETS.length, missing });
      return;
    }

    let done = 0;
    let updated = 0;
    const failed = [];
    for (const url of GAME_ASSETS) {
      try {
        const oldResponse = await cache.match(url);
        if (event.data.type === 'CACHE_GAME_ASSETS' && oldResponse) {
          done++;
          reply({ type:'progress', done, total:GAME_ASSETS.length, url, failed:failed.length });
          continue;
        }

        const response = await fetch(new Request(url, {
          cache:'no-cache',
          mode:url.startsWith('https://') ? 'no-cors' : 'same-origin'
        }));
        if (!response || (!response.ok && response.type !== 'opaque')) {
          throw new Error('HTTP '+(response && response.status));
        }

        let changed = !oldResponse;
        if (oldResponse) {
          const oldTag=oldResponse.headers.get('etag');
          const newTag=response.headers.get('etag');
          const oldModified=oldResponse.headers.get('last-modified');
          const newModified=response.headers.get('last-modified');
          const oldLength=oldResponse.headers.get('content-length');
          const newLength=response.headers.get('content-length');
          if (oldResponse.type === 'opaque' && response.type === 'opaque') changed=false; // These CDN URLs are version-pinned; opaque headers cannot be compared.
          else if (oldTag && newTag) changed=oldTag!==newTag;
          else if (oldModified && newModified) changed=oldModified!==newModified || oldLength!==newLength;
          else changed=true;
        }
        if (changed || event.data.type === 'CACHE_GAME_ASSETS') {
          await cache.put(url, response.clone());
          if (changed) updated++;
        }
      } catch (error) {
        failed.push({ url, error:String(error && error.message || error) });
      }
      done++;
      reply({ type:'progress', done, total:GAME_ASSETS.length, url, failed:failed.length });
    }
    reply({
      type:event.data.type==='REFRESH_GAME_ASSETS'?'refresh-complete':'complete',
      total:GAME_ASSETS.length,
      updated,
      failed
    });
  })().catch(error => reply({ type:'fatal', error:String(error && error.message || error) })));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const pinnedCdn = url.href === 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js' ||
                    url.href === 'https://cdn.jsdelivr.net/npm/tone@15.1.22/build/Tone.js' ||
                    url.href === 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';

  if (pinnedCdn) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && (response.ok || response.type === 'opaque')) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response('Required browser library is not cached yet. Connect once and reload Mafia.', {
            status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}
          });
        })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy)));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request) || await caches.match('./index.html');
          return cached || new Response('Mafia is not available offline yet. Open it once while connected to the internet.', {
            status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
        }
        return response;
      });
    })
  );
});
