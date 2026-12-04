# Yapay zekâ olarak Claude (Anthropic): kurulum

Claude kurulunca sitedeki bütün yapay zekâ okumaları **önce Claude ile** yapılır:

- **Ruhsat okuma:** "Ruhsattan ekle"ye bırakılan ve WhatsApp'tan gelen ruhsat fotoğrafları (plaka, çekici / dorse, boş ağırlık).
- **Sohbet balonu (tam yetkili asistan):** sağ alttaki sohbet kutusuna yazılan her şey. Ayrıntılar aşağıda.
- Müşteri mesajları, liste fotoğrafları ve mail eklerindeki beyannameler.

Gemini de kuruluysa **yedek** olur: Claude o an okuyamazsa (kullanım sınırı, yoğunluk, bağlantı) aynı istek kendiliğinden
Gemini'ye gider. Yalnızca Claude kuruluysa yalnızca Claude kullanılır. Gemini'yi kaldırmanız gerekmez.

## 1. Anahtar alma
1. https://console.anthropic.com adresinde hesap açın ya da giriş yapın.
2. **Billing** bölümünden kredi yükleyin ya da ödeme yöntemi ekleyin: https://console.anthropic.com/settings/billing
   (Ücret kullanım başınadır; güncel fiyatlar: https://www.anthropic.com/pricing).
3. **API Keys** → **Create Key**: https://console.anthropic.com/settings/keys
4. Çıkan anahtarı kopyalayın. Kimseyle paylaşmayın; sohbete, e-postaya yazmayın.

## 2. Supabase'e kaydetme
**Edge Functions** → **Secrets**: https://supabase.com/dashboard/project/ollrccfqiqilbflanuik/functions/secrets

| Ad | Değer |
|---|---|
| `ANTHROPIC_API_KEY` | 1. adımda kopyaladığınız anahtar |
| `CLAUDE_MODEL` | İsteğe bağlı. Boşsa `claude-sonnet-5-5`. O model olmazsa sırayla `claude-sonnet-5-5`, `claude-haiku-5-5` denenir |
| `CLAUDE_CHAT_MODEL` | İsteğe bağlı. Yalnızca kısa sohbet komutlarında önce denenen model; daha hızlı ve ucuz cevap için `claude-haiku-5-5` yazılabilir |

## 3. Fonksiyonları güncelleme
1. https://supabase.com/dashboard/project/ollrccfqiqilbflanuik/functions adresinde **ruhsat-oku** fonksiyonunu açın.
2. **Code** sekmesinde eski kodu tamamen silin, `supabase/functions/ruhsat-oku/index.ts` dosyasının tamamını yapıştırıp **Deploy**'a basın.
3. Aynısını **whatsapp-webhook** için `supabase/functions/whatsapp-webhook/index.ts` ile yapın (yalnızca Claude kuruluyken de
   WhatsApp fotoğraflarının sunucuda okunması için).

## 4. Deneme
Siteyi yenileyin (Ctrl + F5).
- **Ruhsattan ekle**'ye bir ruhsat fotoğrafı sürükleyin: altında **"Okundu · yapay zekâ"** yazmalı.
- Sohbet balonuna yazın: "bugün kaç araç tesiste?", "34 ABC 123'ün beyanname numarası ne?", "CB 1234 AB kaydını sil".
- Hangi modelin okuduğunu görmek için: **Edge Functions → ruhsat-oku → Logs**
  (https://supabase.com/dashboard/project/ollrccfqiqilbflanuik/functions/ruhsat-oku/logs). Her cevap için
  `ruhsat-oku: claude-... <süre> ms` satırı yazılır.

## Sohbet balonu neler yapabilir
- **Araç bildirimi:** "Yarın 34 ABC 123 / PB 5678 CD gelecek", "CB 1234 AB cuma gününe ertelendi", "06 KL 4567 iptal".
- **Düzeltme:** müşteri, beyanname, nakliyeci, not, plaka, ruhsat ağırlığı, saat, tarih, tesiste / T1 / bitti
  ("24. sıradaki aracın müşterisini ETL LOJ yap", "BULTRANS'ın hepsi T1 yazıldı", "bu aracı bitti yap").
- **Silme:** "CB 1234 AB kaydını sil", "3. sıradaki aracı panodan kaldır". Her zaman önce **Sil / Vazgeç** sorulur; silinen
  kayıt **Geri al** ile aynı haliyle geri gelir. Ana plaka kaydı silinmez.
- **Soru:** panodaki her şey sorulabilir: "BULTRANS'ın beyanname numaraları ne?", "en çok aracı olan müşteri hangisi?",
  "bu hafta TORNADO'nun hangi araçları geldi?". Cevap yalnızca panodaki bilgilerden verilir; bilgi yoksa açıkça söylenir.
- **Sıralama, sayfa açma, geri alma:** "sıralamayı biten, tesiste, T1 olarak düzenle", "raporlara git", "geri al".
- Toplu değişiklik (bir müşterinin bütün araçları) ve silme önce onay ister. Müşterilerden gelen WhatsApp / mail mesajları
  bu yetkilere sahip değildir: onlar yalnızca okunur ve onayınıza düşer.

## Sorun giderme
Kartta ya da sohbette nedeni yazar ("Teknik ayrıntı"). Ayrıntı için Logs sayfasına bakın.
- `Claude anahtarı (ANTHROPIC_API_KEY) geçersiz`: anahtar yanlış kopyalanmış ya da silinmiş. 2. adımı yeniden yapın.
- `Claude hesabında kredi yok`: Billing sayfasından kredi yükleyin.
- `Claude kullanım sınırı doldu`: kısa süre bekleyip yeniden denenir. Gemini kuruluysa bu arada Gemini okur.
- Gemini'ye hiç geçilmesin istiyorsanız `GEMINI_API_KEY` değerini silin.

**Gizlilik:** Claude kuruluyken ruhsat fotoğrafları, mesajların metni ve sohbet cümleleri (panonun özetiyle birlikte) okunmak
üzere Anthropic'e gönderilir. Güncel koşullar: https://www.anthropic.com/legal/commercial-terms. Gizlilik sayfası
(`gizlilik.html`) bunu belirtir.
