/* Bộ nhớ đệm cho phần vỏ app Camex. Dữ liệu lương KHÔNG đi qua đây:
   mọi trang của Google (phiếu lương, nghỉ phép, thưởng Tết) luôn lấy trực tiếp từ mạng.
   Khi sửa index.html, tăng số phiên bản dưới đây (v1 → v2…) để điện thoại nhận bản mới. */
var PHIEN_BAN = 'camex-v5';
var TEP = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
           './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(PHIEN_BAN).then(function (c) { return c.addAll(TEP); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== PHIEN_BAN; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; // trang Google: không can thiệp
  // Lấy bản mới từ mạng trước; mất mạng thì dùng bản đã lưu
  e.respondWith(fetch(e.request).then(function (r) {
    var sao = r.clone(); caches.open(PHIEN_BAN).then(function (c) { c.put(e.request, sao); }); return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
  }));
});
