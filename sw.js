/* 阿道游戏厅离线缓存：首次点“离线缓存”后，断网也能直接从手机打开。 */
const VERSION = 'arcade-v29';
const CACHE = VERSION;

// 应用外壳：保证断网时首页、播放器和模拟器核心能启动
const SHELL = [
    './index.html',
    './games.js',
    './player.html',
    './manifest.webmanifest',
    './icons/app-180.png',
    './icons/app-192.png',
    './icons/app-512.png',
    './data/loader.js',
    './data/emulator.min.js',
    './data/emulator.min.css',
    './data/localization/zh.json'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return cache.addAll(SHELL);
        }).then(function () {
            return self.skipWaiting();
        })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (key) {
                if (key !== CACHE) return caches.delete(key);
            }));
        }).then(function () {
            return self.clients.claim();
        })
    );
});

function put(request, response) {
    return caches.open(CACHE).then(function (cache) {
        return cache.put(request, response);
    }).catch(function () { });
}

// 页面导航：优先网络（保证更新及时），断网时回落到缓存
function networkFirst(request) {
    return fetch(request).then(function (response) {
        if (response && response.ok) put(request, response.clone());
        return response;
    }).catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (cached) {
            return cached || caches.match('./index.html');
        });
    });
}

// 静态资源：优先缓存；未命中再请求并缓存（超过 32MB 的大文件留给“离线缓存”显式下载）
function cacheFirst(request) {
    return caches.match(request, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        return fetch(request).then(function (response) {
            if (response && response.status === 200) {
                const length = Number(response.headers.get('Content-Length') || 0);
                if (!length || length <= 32 * 1024 * 1024) {
                    put(request, response.clone());
                }
            }
            return response;
        });
    });
}

self.addEventListener('fetch', function (event) {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;
    // 存档接口不缓存，服务不可用时由页面自行回落到浏览器存储
    if (url.pathname.indexOf('/api/') !== -1) return;

    if (request.mode === 'navigate' || url.pathname.endsWith('/games.js') || url.pathname.endsWith('/player.html')) {
        event.respondWith(networkFirst(request));
        return;
    }
    event.respondWith(cacheFirst(request));
});

async function cacheAll(urls, client) {
    const cache = await caches.open(CACHE);
    let done = 0;
    let failed = 0;
    for (const url of urls) {
        try {
            const hit = await cache.match(url, { ignoreSearch: true });
            if (!hit) {
                const response = await fetch(url, { cache: 'no-store' });
                if (!response.ok) throw new Error('HTTP ' + response.status);
                await cache.put(url, response.clone());
            }
            done += 1;
        } catch (error) {
            failed += 1;
        }
        if (client) {
            client.postMessage({
                type: 'CACHE_PROGRESS',
                done: done,
                failed: failed,
                total: urls.length
            });
        }
    }
    if (client) {
        client.postMessage({
            type: 'CACHE_DONE',
            done: done,
            failed: failed,
            total: urls.length
        });
    }
}

self.addEventListener('message', function (event) {
    const data = event.data || {};
    if (data.type !== 'CACHE_ALL' || !Array.isArray(data.urls)) return;
    event.waitUntil(cacheAll(data.urls, event.source));
});
