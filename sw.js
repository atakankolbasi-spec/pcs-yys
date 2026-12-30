/* PCS TRANSIT YYS - service worker.
 * Uygulama dosyalarını önbellekte tutar; internet yokken site yine açılır.
 * Önce ağ denenir (güncel sürüm her zaman ağdan gelir), ağ yoksa önbellekteki kopya kullanılır.
 * GitHub Pages dosyaları tarayıcıda 10 dakika önbellekte tutar; bu yüzden her istek sunucuya
 * "değişti mi?" diye sorularak (cache: 'no-cache') yapılır, güncelleme hemen görünür.
 * Supabase istekleri (başka alan adı) önbelleğe alınmaz. */
const CACHE = 'pcs-shell-v1';
const SHELL = [
  './', 'app.css', 'kule.css', 'nakliye.css', 'altin.css', 'signature.css', 'signature-v2.css', 'signature-v2-assets/hero.webp', 'signature-v2-assets/blue.webp', 'signature-v2-assets/teal.webp', 'signature-v2-assets/violet.webp', 'signature-assets/logo.webp', 'signature-assets/hero.webp', 'signature-assets/road.webp', 'signature-assets/showroom.webp', 'nakliye.js', 'nakliye-belge.js', 'sahne.js', 'app.js', 'xlsx.js', 'xlsx-templates.js', 'vendor.js',
  'signature-v2-assets/exact/map-warehouse.webp', 'signature-v2-assets/exact/pcs-logo.webp', 'signature-v2-assets/exact/pcs-logo-reference.webp', 'signature-v2-assets/exact/road-bultrans.webp', 'signature-v2-assets/exact/road-etl.webp', 'signature-v2-assets/exact/road-pcs.webp', 'signature-v2-assets/exact/road-plastnak.webp', 'signature-v2-assets/exact/showroom-bultrans.webp', 'signature-v2-assets/exact/showroom-front.webp', 'signature-v2-assets/exact/showroom-interior.webp', 'signature-v2-assets/exact/showroom-neutral.webp', 'signature-v2-assets/exact/showroom-wide.webp', 'signature-v2-assets/exact/showroom-empty.webp', 'signature-v2-assets/exact/showroom-rear.webp', 'signature-v2-assets/exact/sidebar.webp',
  'manifest.webmanifest', 'logo.svg', 'favicon-48.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
  'fonts/Roboto-Light.woff2', 'fonts/Roboto-Regular.woff2', 'fonts/Roboto-Medium.woff2', 'fonts/Roboto-Bold.woff2',
  'fonts/Inter-latin.woff2', 'fonts/Inter-latin-ext.woff2', 'fonts/PlusJakartaSans-latin.woff2', 'fonts/PlusJakartaSans-latin-ext.woff2',
  'fonts/Cormorant-700-latin.woff2', 'fonts/Cormorant-700-latin-ext.woff2', 'fonts/Cormorant-600i-latin.woff2', 'fonts/Cormorant-600i-latin-ext.woff2',
  'fonts/BarlowSC-600-latin.woff2', 'fonts/BarlowSC-600-latin-ext.woff2', 'fonts/BarlowSC-700-latin.woff2', 'fonts/BarlowSC-700-latin-ext.woff2'
];
const NETWORK_TIMEOUT = 5000;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(SHELL.map(url => cache.add(new Request(url, { cache: 'no-cache' })).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pcs-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const nav = req.mode === 'navigate';
  /* Panodan başka sayfalar (gizlilik.html gibi) doğrudan ağdan gelir; panonun kopyasının yerine geçmez */
  if (nav && !/\/(index\.html)?$/.test(url.pathname)) return;
  /* Sayfa istekleri (?izle=... dahil) tek kopya olarak './' anahtarıyla saklanır */
  const key = nav ? './' : req;
  let saved;
  /* Sayfa isteğinin ayarları değiştirilemediği için aynı adrese yeni bir istek yapılır;
     yönlendirme olursa tarayıcı kendisi takip eder (redirect: 'manual'). */
  const fresh = nav
    ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' })
    : new Request(req, { cache: 'no-cache' });
  const network = fetch(fresh).then(res => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      saved = caches.open(CACHE).then(cache => cache.put(key, copy)).catch(() => {});
    }
    return res;
  });
  event.waitUntil(network.then(() => saved).catch(() => {}));
  event.respondWith(networkFirst(key, nav, network));
});

async function networkFirst(key, nav, network) {
  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT, null));
  try {
    const res = await Promise.race([network, timeout]);
    if (res) return res;
  } catch (_) { /* ağ yok: önbelleğe düş */ }
  const cached = await caches.match(key, { ignoreSearch: nav });
  /* yönlendirilmiş yanıt sayfa isteğine verilemez; gövdesini yeni yanıta kopyala */
  if (cached && cached.redirected) return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers: cached.headers });
  return cached || network;
}
