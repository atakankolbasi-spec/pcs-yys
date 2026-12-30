# PCS TRANSİT YYS

Araç geliş ve gümrük işlemleri takip panosu. Kurulum gerektirmeyen statik bir sitedir;
veriler Supabase'de tutulur.

Site GitHub Pages'te yayınlanır: https://atakankolbasi-spec.github.io/pcs-yys/
`main` dalına yapılan her değişiklik 1–2 dakika içinde otomatik yayına girer.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Sayfa iskeleti ve güvenlik ayarları (CSP) |
| `gizlilik.html` | Herkese açık gizlilik politikası (Meta/WhatsApp uygulaması bu adresi ister). Veri silme bölümü: `gizlilik.html#veri-silme` |
| `app.css` | Tüm görünüm / stil (Klasik tasarım) |
| `kule.css` | "Kontrol Kulesi" tasarımı: yüzen koyu yan menü, cam üst çubuk, renkli çerçeveli karşılama bandı (aşağı inince kısa hali üstte sabit kalır), genel bakış kartları, hızlı arama (Ctrl+K). Varsayılan budur; Ayarlar > Tasarım ve hazır temalar > Klasik ile önceki görünüme dönülür. Güvenlik ve saha ekranını değiştirmez |
| `altin.css` | "Siyah & Altın" tasarımı: siyah zemin, altın vurgular, hareketli ışıklar, her müşteri için ayrı panel (özet, küçük tır, müşteri linki, WhatsApp, araç ekleme, daraltma), duruma göre süzgeç, geniş ekranda (1100 px ve üstü) yan kart yerine seçili aracın sahnesi ("Sahneyi gizle" ile kapatılır), telefonda tek satırlık araç listesi. Tasarım kişiye özeldir: üst çubuktaki palet düğmesinden ya da Ayarlar > Görünüm'den her cihazda ayrı seçilir |
| `signature.css`, `signature-assets/` | İsteğe bağlı **PCS Signature** tasarımı: gece lojistik tesisi, dört günlük sayaç, gerçek haftalık işlem grafiği, mevcut 3B tırın arkasında showroom, müşteri renklerinde yol bannerları ve PCS logosu. Üst çubukta palet düğmesi veya Ayarlar > Görünüm; yalnızca cihazın tasarım tercihi değişir. Diğer temalar, ortak ayarlar, veri tabanı ve entegrasyonlar korunur. |
| `signature-v2.css`, `signature-v2-assets/` | Beşinci isteğe bağlı tasarım **PCS Signature V2**: panoramik tam üst pano (haritalı karşılama, gerçek sayaçlar, haftalık grafik, NCTS, en uzun bekleyenler, tarih/kontrol kartı ve büyük 3B araç sahnesi) ile kompakt renk uyumlu müşteri listesi. Geniş masaüstünde genel bakış varsayılan açık, 1440px ve üstünde araç sahnesi açık; gizleme ve diğer yerleşim tercihleri V2'ye özel olarak cihazda saklanır. Mobilde kompakt görünüm korunur. Orijinal Signature ve diğer tasarımlar değişmez. |
| `saha.html`, `saha/` | Panoya gömülü 3D "Canlı saha" (tek başına açılınca örnek verilerle çalışır): durum süzgeçleri, plaka arama, araç kartı (süre, beyanname, Tesiste / T1 / Bitti düğmeleri, WhatsApp) ve en uzun bekleyenler. Siyah & Altın'da gece görünümü |
| `sahne.js` | Siyah & Altın'daki 3B tır: seçili araç sahnesi ve müşteri panellerindeki küçük görseller. 3B kütüphane ve modeller (`saha/`) ancak gerektiğinde yüklenir; WebGL yoksa sahne görselsiz çalışır, yeni araç seçilince birkaç saniye döner sonra durur (fare tırın üstündeyken yine döner), ekran kartı yoksa (yazılımla çizim) hep sabit durur |
| `app.js` | Uygulamanın kendisi (pano, raporlar, saha modu, senkron) |
| `nakliye.js`, `nakliye.css` | Nakliye programı (operatör ekranı): müşteri yükleri, boşta yükler, araca atama, seferler. Kurulum ve kullanım: `supabase/NAKLIYE.md` |
| `nakliye.html`, `nakliye-sayfa.js`, `nakliye-sayfa.css` | Nakliye müşteri sayfası (kullanıcı adı ve şifreyle giriş; kullanıcısı olmayan müşteri için `?m=anahtar`) ve depo sayfası (`?d=anahtar`, şifresiz): 5 saniyede bir kendiliğinden yenilenir, yetki sunucuda doğrulanır |
| `nakliye-musteri.js`, `nakliye-depo.js`, `nakliye-qr.js`, `qr/` | Nakliye sayfasının eklentileri: müşteri takip/rapor/depoyla sohbet balonu/Excel'den yükleme, depo teslim alma (fotoğraf, sayım farkı)/Program/Okut, QR etiket ve kamerayla okuma (`qr/` içinde MIT/Apache lisanslı hazır kütüphaneler) |
| `nakliye-belge.js` | Lade Liste ve CMR belgelerini tarayıcıda A4 olarak hazırlar (önizleme, yazdır / PDF) |
| `musteri.html`, `musteri.js`, `musteri.css` | Müşteri sayfası (`musteri.html?k=ANAHTAR`): müşteri giriş yapmadan yalnızca kendi araçlarının tesis giriş / işlem bitti / çıkış saatlerini görür. Linki düzenleyici üretir (müşteri bloğundaki bağlantı düğmesi). Kurulum: `supabase/musteri-linki-kantar-kurulumu.sql` |
| `xlsx.js` | Excel içe / dışa aktarma |
| `xlsx-templates.js` | Excel şablonları (openpyxl ile üretildi) |
| `vendor.js` | Supabase istemcisi |
| `sw.js` | Service worker: internet yokken sitenin açılmasını sağlar |
| `fonts/` | Roboto, Inter, Plus Jakarta Sans, Cormorant Garamond ve Barlow Semi Condensed yazı tipleri (WOFF2; Roboto dışındakiler SIL Open Font License, lisans metinleri aynı klasörde) |
| `ocr/` | "Ruhsattan ekle" için tarayıcıda çalışan metin okuma programı (Tesseract). Ayrıntı: `ocr/README.md` |
| `_headers` | Sunucu güvenlik başlıkları. **GitHub Pages'te etkisizdir**; site Cloudflare Pages veya Netlify'a taşınırsa kullanılır. Gömülmeye (iframe) karşı koruma bu yüzden `app.js` başında yapılır. |
| `supabase/` | Veritabanı tarafı notları, kurulum SQL'leri ve WhatsApp sunucu fonksiyonu. WhatsApp kurulumu: `supabase/WHATSAPP.md`, mesajdan ve sağ alttaki sohbet balonundan araç ekleme (yazı ya da liste fotoğrafı), kayıt düzeltme ve soru sorma (Gemini): `supabase/MESAJ.md` |
| `scripts/gunluk-rapor/` | GitHub'da zamanlanmış görevlerin betikleri: günlük rapor maili (`gonder.mjs`) ve gece yedeği e-postası (`yedek.mjs`). Kurulum: `supabase/README.md` bölüm 10 ve 12 |
| `scripts/mail-oku/` | Müşteri maillerini okuyan betik (`oku.mjs`): Gmail kutusundaki gelecek araç maillerini sitede onay bekleyen "Mail" mesajı olarak kaydeder. Kurulum: `supabase/MAIL.md` |
| `.github/workflows/` | Testler (`test.yml`), günlük rapor, gece yedeği, mail okuma (`mail-oku.yml`) ve Supabase'i canlı tutan görevler |
| `tests/` | Otomatik tarayıcı testleri (uygulamanın parçası değildir) |

## Düzenleme yaparken

- Bir dosyayı değiştirmeden önce **GitHub'daki güncel halini indirin.** Eski bir kopyayı
  yüklemek sonradan yapılan düzeltmeleri geri alır.
- Sayfaya satır içi `<script>` eklemeyin: güvenlik ayarı (CSP) yalnızca ayrı `.js`
  dosyalarına izin verir. Yeni kodu `app.js`'e ekleyin.
- Yeni bir dosya eklerseniz ve internetsiz de açılması gerekiyorsa `sw.js` içindeki
  `SHELL` listesine de ekleyin.

## Testler

GitHub'a her yüklemede testler otomatik çalışır (Actions sekmesi). Bilgisayarda çalıştırmak için:

```bash
cd tests
npm install
npx playwright install chromium
npx playwright test
```
