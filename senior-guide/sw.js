// 오프라인 실행용 서비스 워커.
// - 앱 화면(html)은 인터넷이 되면 항상 새로 받아요. 그래서 고친 내용이 바로 전해져요.
// - 인터넷이 안 되면 저장해 둔 화면을 보여 줘요.
// - 아이콘·글꼴은 저장해 둔 것을 먼저 써요.
// 아이콘이나 글꼴을 바꿨을 때만 아래 VERSION 숫자를 하나 올려 주세요.
const VERSION = 2;
const CACHE = 'kg-v' + VERSION;
const FILES = ['./', './index.html', './manifest.webmanifest', './privacy.html',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const put = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;

  const isPage = req.mode === 'navigate' || /\.(html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isPage) {
    // 새 버전 먼저, 안 되면 저장해 둔 것
    e.respondWith(fetch(req, {cache: 'no-cache'}).then(res => put(req, res))
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  // 아이콘·글꼴: 저장해 둔 것 먼저
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => put(req, res))));
});
