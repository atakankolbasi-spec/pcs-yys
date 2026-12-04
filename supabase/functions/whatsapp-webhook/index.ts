// WhatsApp'tan gelen ruhsat fotoğraflarını alan sunucu fonksiyonu (Supabase Edge Function).
// Kurulum adımları: supabase/WHATSAPP.md
//
// Meta, WhatsApp numarasına her mesaj geldiğinde bu adrese haber verir. Fonksiyon:
//   1. İsteğin gerçekten Meta'dan geldiğini imzadan doğrular (WA_APP_SECRET).
//   2. Fotoğrafı WhatsApp'tan indirip "ruhsat-gelen" deposuna koyar.
//   3. incoming_ruhsat tablosuna bir satır ekler ve fotoğrafa ✅ ile tepki verir.
//   4. Yapay zekâ kuruluysa (ANTHROPIC_API_KEY ya da GEMINI_API_KEY; supabase/CLAUDE-AI.md, supabase/GEMINI.md) fotoğrafı hemen, arka planda ruhsat-oku
//      fonksiyonuna okutur; okunan plaka ve ağırlıkları satıra yazar. Panonun açık olmasını beklemez.
//      Fotoğrafta ruhsat çıkmadıysa ama araç listesi varsa (müşterinin gönderdiği liste ekran görüntüsü) liste
//      yazı mesajı gibi okunur ve onay bekleyen mesaj olarak kaydedilir (incoming_messages). Ne ruhsat ne liste
//      okunabildiyse gönderene ⚠️ ile tepki verip ruhsatı yeniden çekmesini ister.
//      Gemini o an okuyamazsa (sınır dolu, Google yoğun) fotoğrafı panonun açık olduğu bilgisayara bırakır;
//      o bilgisayar bekleyip yeniden dener. Gemini kurulu değilse fotoğrafı hep o bilgisayar okur.
//      Okunan fotoğraf "Ruhsattan ekle" penceresinde onay bekler; hiçbir araç sorulmadan panoya eklenmez.
//   5. Yazı mesajları (ör. "yarın şu araçlar gelecek: 34 ABC 123 / PB 5678 CD"): Gemini kuruluysa ve mesaj
//      incoming_messages tablosu (supabase/mesaj-kurulumu.sql) kuruluysa mesaj kaydedilir ve arka planda ruhsat-oku
//      fonksiyonunun mesaj moduyla okunur (plaka, tarih, saat; gelecek / ertelendi / iptal). Araç bulunduysa gönderene
//      ✅ ile tepki verilir; sonuç sitede onay bekler, hiçbir araç sorulmadan eklenmez, değiştirilmez ya da silinmez.
//      Araç bulunamadıysa (ya da yazıda hiç rakam yoksa) gönderene ne gönderebileceği yazılır. Bir numaradan saatte
//      20'den fazla mesaj okunmaz.
//   6. Diğer mesajlara (video, ses, dosya, Gemini kurulu değilken yazı) ne gönderileceğini yazar. WA_REPLY=kapali ile
//      gönderene hiçbir cevap ve tepki gitmez.
//   7. 60 günden eski fotoğrafları depodan siler, kapanmış eski mesajları tablodan kaldırır (WA_KEEP_DAYS ile değişir);
//      fotoğraflardan okunan bilgiler kalır.
//
// Dışarıdan paket kullanmaz ve tek dosyadır: Supabase panelindeki düzenleyiciye olduğu gibi
// yapıştırılabilir. Kod bilerek düz JavaScript yazıldı; testler Node'da da çalıştırabiliyor.
//
// Gerekli gizli ayarlar (Supabase > Edge Functions > Secrets):
//   WA_VERIFY_TOKEN  Meta'da webhook tanımlarken yazacağınız, kendi belirlediğiniz parola
//   WA_APP_SECRET    Meta uygulamasının "App secret" değeri
//   WA_TOKEN         WhatsApp'a erişim anahtarı (kalıcı "System user" anahtarı)
//   ANTHROPIC_API_KEY / GEMINI_API_KEY   İsteğe bağlı. Biri varsa fotoğraflar burada hemen okunur (ruhsat-oku fonksiyonu da kurulu olmalı)
// SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY Supabase tarafından kendiliğinden verilir.

const BUCKET = 'ruhsat-gelen';
const TABLE = 'incoming_ruhsat';
const MSG_TABLE = 'incoming_messages';
const MSG_MAX_CHARS = 4000;       // daha uzun yazı kırpılır
const MSG_PER_HOUR = 20;          // bir numaradan saatte okunacak en çok mesaj (Gemini kullanımı tükenmesin)
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'image/gif': 'gif' };
const HELP = 'Bu numara araç ruhsatı fotoğraflarını otomatik olarak sisteme aktarır. Lütfen çekici ve dorse ruhsatının fotoğrafını gönderin.';
const HELP_AI = 'Bu numara araç ruhsatı fotoğraflarını ve gelecek araç listelerini otomatik olarak sisteme aktarır. Ruhsatın fotoğrafını ya da gelecek araçların plakalarını (tarihiyle birlikte) yazarak gönderebilirsiniz.';
const HELP_FILE = 'Bu dosya okunamıyor. Lütfen ruhsatı fotoğraf (resim) olarak gönderin.';
const RETAKE = problem => `⚠️ Bu fotoğraftaki ruhsat okunamadı${problem ? ` (${problem.replace(/[.\s]+$/, '').slice(0, 150)})` : ''}. ` +
  'Lütfen ruhsatı düz, yakından, parlama olmadan ve kenarlarını kesmeden yeniden çekip gönderin.\n\n' +
  '⚠️ We could not read the registration document in this photo. Please take a clear, straight photo of the whole ' +
  'document without glare and send it again.';
// Arka plandaki okuma Supabase'in bir çağrıya tanıdığı süreyi (150 sn) aşmasın.
const READ_BUDGET_MS = 110000;

const env = k => String(globalThis.Deno?.env.get(k) ?? '').trim();
// ruhsat-oku'nun kullandığı yapay zekâ anahtarlarından biri (Claude ya da Gemini) bu projede tanımlı mı
const aiKey = () => !!(env('ANTHROPIC_API_KEY') || env('GEMINI_API_KEY'));
const graph = path => `https://graph.facebook.com/${env('WA_GRAPH_VERSION') || 'v23.0'}/${path}`;
const repliesOff = () => /^(0|hayir|hayır|kapali|kapalı|off|false|no)$/i.test(env('WA_REPLY'));
const sleep = ms => new Promise(ok => setTimeout(ok, ms));

// Cevap döndükten sonra arka planda süren işler (fotoğrafın okunması). Supabase'de EdgeRuntime.waitUntil
// işin bitmesini bekletir; testler idle() ile bekler.
const background = new Set();
function later(promise) {
  const task = promise.catch(e => console.error('Arka plan işi yarım kaldı:', e?.message || e)).finally(() => background.delete(task));
  background.add(task);
  globalThis.EdgeRuntime?.waitUntil?.(task);
}
export const idle = () => Promise.all([...background]);

function supabase(path, init = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  return fetch(env('SUPABASE_URL') + path, { ...init, headers: { apikey: key, Authorization: `Bearer ${key}`, ...(init.headers || {}) } });
}

async function must(res, what) {
  if (!res.ok) throw new Error(`${what}: ${res.status} ${(await res.text().catch(() => '')).slice(0, 300)}`);
  return res;
}

// Meta her isteği uygulama anahtarıyla imzalar (X-Hub-Signature-256). İmzası tutmayan istek reddedilir;
// böylece adresi bilen başka biri sisteme sahte kayıt ekleyemez.
async function signatureOk(raw, header) {
  const secret = env('WA_APP_SECRET');
  if (!secret) { console.error('WA_APP_SECRET tanımlı değil; istekler doğrulanamıyor.'); return false; }
  const m = /^sha256=([0-9a-f]{64})$/i.exec(header || '');
  if (!m) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const sig = new Uint8Array(m[1].match(/../g).map(h => parseInt(h, 16)));
  return crypto.subtle.verify('HMAC', key, sig, raw);
}

async function send(phoneId, message) {
  if (!phoneId || !message.to || repliesOff()) return;
  try {
    const res = await fetch(graph(`${phoneId}/messages`), {
      method: 'POST',
      headers: { Authorization: `Bearer ${env('WA_TOKEN')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', ...message })
    });
    if (!res.ok) console.error('WhatsApp cevabı gönderilemedi:', res.status, (await res.text()).slice(0, 300));
  } catch (e) {
    console.error('WhatsApp cevabı gönderilemedi:', e?.message || e);
  }
}

async function saveImage(msg, media, contact, phoneId) {
  const id = String(msg.id || '');
  if (!id) return;
  // Meta aynı bildirimi tekrar gönderebilir; kaydedilmiş mesaj ikinci kez eklenmez.
  const seen = await must(await supabase(`/rest/v1/${TABLE}?select=id&wa_message_id=eq.${encodeURIComponent(id)}`), 'Kayıt kontrolü');
  if ((await seen.json()).length) return;

  const token = env('WA_TOKEN');
  const info = await (await must(await fetch(graph(encodeURIComponent(media.id)), { headers: { Authorization: `Bearer ${token}` } }), 'Fotoğraf bilgisi alınamadı')).json();
  const file = await must(await fetch(info.url, { headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'pcs-yys-whatsapp/1.0' } }), 'Fotoğraf indirilemedi');
  const mime = String(info.mime_type || media.mime_type || 'image/jpeg').split(';')[0].trim().toLowerCase();
  const bytes = new Uint8Array(await file.arrayBuffer());

  const sentAt = new Date((Number(msg.timestamp) || Date.now() / 1000) * 1000);
  const path = `${sentAt.toISOString().slice(0, 10)}/${id.replace(/[^A-Za-z0-9_-]/g, '_')}.${EXT[mime] || 'jpg'}`;
  await must(await supabase(`/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST', headers: { 'Content-Type': mime, 'x-upsert': 'true' }, body: bytes
  }), 'Fotoğraf depoya kaydedilemedi');

  // Gemini kuruluysa satır "sunucuda okunuyor" diye açılır (claimed_by boş); açık ekranlar dokunmaz.
  const readHere = aiKey();
  await must(await supabase(`/rest/v1/${TABLE}?on_conflict=wa_message_id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({
      wa_message_id: id,
      from_number: String(msg.from || '').replace(/\D/g, ''),
      sender_name: String(contact?.profile?.name || '').slice(0, 200),
      caption: String(media.caption || '').slice(0, 1000),
      media_path: path,
      mime,
      created_at: sentAt.toISOString(),
      ...(readHere ? { status: 'okunuyor', claimed_at: new Date().toISOString() } : {})
    })
  }), 'Kayıt eklenemedi');

  await send(phoneId, { to: msg.from, type: 'reaction', reaction: { message_id: id, emoji: '✅' } });
  if (readHere) later(readOnServer({ id, bytes, mime, to: msg.from, phoneId, meta: { from: String(msg.from || '').replace(/\D/g, ''), name: String(contact?.profile?.name || '').slice(0, 200), caption: String(media.caption || '').slice(0, 500), at: sentAt.toISOString() } }));
}

// ruhsat-oku fonksiyonuna (Gemini) bir fotoğraf ya da mesaj okutur. ruhsat-oku yedek modelleri kendisi dener; burada
// yalnızca hepsinin sınırı doluysa ya da Google yoğunsa biraz beklenip yeniden sorulur. valid(cevap) cevabın beklenen
// biçimde olup olmadığını söyler. Okunamazsa null.
async function readWith(body, contentType, valid, extraHeaders = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY'), start = Date.now(), left = () => READ_BUDGET_MS - (Date.now() - start);
  for (let i = 0; i < 3 && left() > 20000; i++) {
    let res;
    try {
      res = await fetch(env('SUPABASE_URL') + '/functions/v1/ruhsat-oku', {
        method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': contentType, ...extraHeaders }, body,
        signal: AbortSignal.timeout(left())
      });
    } catch (e) {
      console.error('ruhsat-oku cevap vermedi:', e?.name || e);
      return null;
    }
    const out = await res.json().catch(() => null);
    if (res.ok && valid(out)) return out;
    console.error('ruhsat-oku okuyamadı:', res.status, out?.error || '', out?.reason || '');
    if (out?.fatal || !(res.status === 429 || res.status >= 500)) return null;
    const wait = 1000 * Math.min(40, res.status === 429 ? Math.max(1, Number(out?.retry_after) || 15) : 10);
    if (left() - wait < 20000) return null;
    await sleep(wait);
  }
  return null;
}
const readPhoto = (bytes, mime) => readWith(bytes, mime, b => Array.isArray(b?.vehicles));
// Ruhsat çıkmayan fotoğraf: müşterinin gönderdiği araç listesinin ekran görüntüsü olabilir (ruhsat-oku "liste" modu).
const readListPhoto = (bytes, mime, today) => readWith(bytes, mime, b => Array.isArray(b?.items), { 'x-pcs-mode': 'liste', 'x-pcs-today': today });
const readMessage = text => readWith(JSON.stringify({ text }), 'application/json', b => Array.isArray(b?.items));

// Arka planda okuma: sonucu satıra yazar. Okunamazsa satırı açık ekranlara bırakır ("yeni").
// Satır bu arada bir ekran tarafından üstlenildiyse (claimed_by dolu) dokunulmaz.
async function readOnServer({ id, bytes, mime, to, phoneId, meta = {} }) {
  const where = `/rest/v1/${TABLE}?wa_message_id=eq.${encodeURIComponent(id)}&status=eq.okunuyor&claimed_by=is.null`;
  const update = body => supabase(where, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) });
  const r = await readPhoto(bytes, mime);
  if (!r) { await must(await update({ status: 'yeni', claimed_at: null }), 'Satır ekranlara bırakılamadı'); return; }

  const plated = r.vehicles.filter(v => String(v?.plate || '').length >= 4);
  const t = plated.find(v => v.kind === 'tractor'), d = plated.find(v => v.kind === 'trailer');
  const rest = plated.filter(v => v !== t && v !== d), tractor = t || rest.shift(), trailer = d || rest.shift();
  let weights = [tractor?.empty_weight_kg, trailer?.empty_weight_kg].filter(Boolean);
  if (weights.length < 2) { const all = r.vehicles.map(v => v?.empty_weight_kg).filter(Boolean); if (all.length <= 2) weights = all; }
  const problem = String(r.problem || '').trim();
  // Ruhsat çıkmadı: araç listesi fotoğrafı olabilir. Liste okunursa fotoğraf satırı kapanır, liste onay bekleyen mesaj olur.
  if (!plated.length && await readAsList({ id, bytes, mime, meta, close: update })) return;
  const body = {
    status: 'bekliyor', claimed_at: null, tractor: tractor?.plate || '', trailer: trailer?.plate || '', weights, fuzzy: false,
    note: plated.length ? '' : 'Yapay zekâ ruhsatı okuyamadı' + (problem ? ' · ' + problem.slice(0, 200) : ''),
    ai: { vehicles: r.vehicles, problem, model: String(r.model || '') }
  };
  let res = await update(body);
  // "ai" sütunu yoksa (whatsapp-kurulumu.sql'in son hali çalıştırılmadıysa) onsuz yaz
  if (!res.ok && /PGRST204|'ai' column/.test(await res.clone().text().catch(() => ''))) { delete body.ai; res = await update(body); }
  await must(res, 'Okunan bilgiler yazılamadı');

  if (!plated.length) {
    await send(phoneId, { to, type: 'reaction', reaction: { message_id: id, emoji: '⚠️' } });
    await send(phoneId, { to, type: 'text', context: { message_id: id }, text: { body: RETAKE(problem) } });
  }
}

// Fotoğrafı araç listesi olarak okutur. Liste çıktıysa onay bekleyen mesaj olarak kaydedilir ve fotoğraf satırı kapatılır
// (close); true döner. Liste yoksa, okunamadıysa ya da mesaj tablosu kurulu değilse false döner (çağıran ruhsat akışını sürdürür).
async function readAsList({ id, bytes, mime, meta, close }) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const r = await readListPhoto(bytes, mime, today);
  if (!r?.items?.length) return false;
  const res = await supabase(`/rest/v1/${MSG_TABLE}?on_conflict=wa_message_id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({
      wa_message_id: id, from_number: meta.from || '', sender_name: meta.name || '',
      body: (meta.caption ? meta.caption + '\n' : '') + '(Fotoğraftaki liste)', status: 'bekliyor', created_at: meta.at,
      ai: { items: r.items, customer: String(r.customer || ''), problem: String(r.problem || '').trim(), model: String(r.model || ''), image: true }
    })
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    if (/PGRST205|42P01|does not exist|schema cache/i.test(detail)) console.error('incoming_messages tablosu yok (supabase/mesaj-kurulumu.sql çalıştırılmamış).');
    else console.error('Liste mesajı kaydedilemedi:', res.status, detail.slice(0, 300));
    return false;
  }
  await must(await close({ status: 'yoksayildi', claimed_at: null, note: 'Araç listesi olarak okundu' }), 'Fotoğraf satırı kapatılamadı');
  return true;
}

// Yazı mesajını kaydeder ve arka planda okutur. Kaydedildiyse (ya da bu mesaj zaten kayıtlıysa) true; tablo kurulu
// değilse false döner (çağıran eski cevabı gönderir).
async function saveText(msg, contact, phoneId) {
  const id = String(msg.id || '');
  const text = String(msg.text?.body || '').trim().slice(0, MSG_MAX_CHARS);
  const from = String(msg.from || '').replace(/\D/g, '');
  if (!id || !text) return true;
  const seen = await supabase(`/rest/v1/${MSG_TABLE}?select=id&wa_message_id=eq.${encodeURIComponent(id)}`);
  if (!seen.ok) {
    const detail = await seen.text().catch(() => '');
    if (/PGRST205|42P01|does not exist|schema cache/i.test(detail)) { console.error('incoming_messages tablosu yok (supabase/mesaj-kurulumu.sql çalıştırılmamış).'); return false; }
    throw new Error(`Mesaj kontrolü: ${seen.status} ${detail.slice(0, 300)}`);
  }
  if ((await seen.json()).length) return true;

  // Rakam içermeyen ya da çok kısa yazılar ("tamam", "teşekkürler") plaka ya da tarih taşımaz: kaydedilmez, Gemini'ye
  // gitmez; gönderene ne gönderebileceği yazılır.
  if (!/\d/.test(text) || text.length < 6) { await send(phoneId, { to: msg.from, type: 'text', text: { body: HELP_AI } }); return true; }
  // Aynı numaradan saatte çok mesaj gelirse okunmaz (Gemini'nin ücretsiz kullanımı tükenmesin).
  if (from) {
    const since = new Date(Date.now() - 3600000).toISOString();
    const recent = await must(await supabase(`/rest/v1/${MSG_TABLE}?select=id&from_number=eq.${from}&created_at=gte.${encodeURIComponent(since)}&limit=${MSG_PER_HOUR}`), 'Mesaj sıklığı kontrolü');
    if ((await recent.json()).length >= MSG_PER_HOUR) { console.error('Çok sık mesaj, okunmadı:', from); return true; }
  }
  const sentAt = new Date((Number(msg.timestamp) || Date.now() / 1000) * 1000);
  await must(await supabase(`/rest/v1/${MSG_TABLE}?on_conflict=wa_message_id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({
      wa_message_id: id, from_number: from, sender_name: String(contact?.profile?.name || '').slice(0, 200), body: text,
      status: 'okunuyor', created_at: sentAt.toISOString()
    })
  }), 'Mesaj kaydedilemedi');
  later(readMessageOnServer({ id, text, to: msg.from, phoneId }));
  return true;
}

// Arka planda mesaj okuma: sonucu satıra yazar. Okunamazsa satır "hata" olur; siteden "Yeniden oku" ile denenir.
async function readMessageOnServer({ id, text, to, phoneId }) {
  const where = `/rest/v1/${MSG_TABLE}?wa_message_id=eq.${encodeURIComponent(id)}&status=eq.okunuyor`;
  const update = async body => must(await supabase(where, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) }), 'Mesaj satırı güncellenemedi');
  const r = await readMessage(text);
  if (!r) { await update({ status: 'hata', note: 'Yapay zekâ mesajı okuyamadı' }); return; }
  const problem = String(r.problem || '').trim();
  if (!r.items.length) {
    await update({ status: 'yoksayildi', note: ('Araç bulunamadı' + (problem ? ' · ' + problem : '')).slice(0, 300), ai: { items: [], customer: '', problem, model: String(r.model || '') } });
    await send(phoneId, { to, type: 'text', context: { message_id: id }, text: { body: HELP_AI } });
    return;
  }
  await update({ status: 'bekliyor', ai: { items: r.items, customer: String(r.customer || ''), problem, model: String(r.model || '') } });
  await send(phoneId, { to, type: 'reaction', reaction: { message_id: id, emoji: '✅' } });
}

async function handleMessage(msg, contact, phoneId) {
  const media = msg.type === 'image' ? msg.image
    : msg.type === 'document' && /^image\//i.test(msg.document?.mime_type || '') ? msg.document : null;
  if (media?.id) return saveImage(msg, media, contact, phoneId);
  if (msg.type === 'text' && aiKey() && await saveText(msg, contact, phoneId)) return;
  if (msg.type === 'text' || msg.type === 'video' || msg.type === 'audio') await send(phoneId, { to: msg.from, type: 'text', text: { body: HELP } });
  else if (msg.type === 'document') await send(phoneId, { to: msg.from, type: 'text', text: { body: HELP_FILE } });
}

// Eski fotoğrafları siler (her çağrıda en fazla 50 tane). Okunan plaka ve ağırlıklar tabloda kalır.
async function cleanup() {
  const days = Math.max(7, Number(env('WA_KEEP_DAYS')) || 60);
  const before = new Date(Date.now() - days * 86400000).toISOString();
  const res = await must(await supabase(`/rest/v1/${TABLE}?select=id,media_path&media_path=not.is.null&created_at=lt.${encodeURIComponent(before)}&order=created_at&limit=50`), 'Eski fotoğraflar listelenemedi');
  const rows = await res.json();
  if (!rows.length) return;
  await must(await supabase(`/storage/v1/object/${BUCKET}`, {
    method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: rows.map(r => r.media_path) })
  }), 'Eski fotoğraflar silinemedi');
  await must(await supabase(`/rest/v1/${TABLE}?id=in.(${rows.map(r => r.id).join(',')})`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ media_path: null })
  }), 'Kayıtlar güncellenemedi');
}

// Kapanmış (eklendi / yoksayıldı / hata) eski mesajları siler. Okunmayı ya da onayı bekleyenlere dokunulmaz.
async function cleanupMessages() {
  const days = Math.max(7, Number(env('WA_KEEP_DAYS')) || 60);
  const before = new Date(Date.now() - days * 86400000).toISOString();
  const res = await supabase(`/rest/v1/${MSG_TABLE}?status=in.(eklendi,yoksayildi,hata)&created_at=lt.${encodeURIComponent(before)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  if (!res.ok && !/PGRST205|42P01|schema cache/i.test(await res.text().catch(() => ''))) console.error('Eski mesajlar silinemedi:', res.status);
}

export async function handle(req) {
  const url = new URL(req.url);
  // Meta webhook'u tanımlarken bir kez GET ile doğrular: parola tutarsa verdiği sayıyı geri döneriz.
  if (req.method === 'GET') {
    const token = env('WA_VERIFY_TOKEN');
    const ok = token && url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === token;
    return ok ? new Response(url.searchParams.get('hub.challenge') || '', { status: 200 }) : new Response('Doğrulama başarısız', { status: 403 });
  }
  if (req.method !== 'POST') return new Response('Yalnızca GET ve POST', { status: 405 });

  const raw = new Uint8Array(await req.arrayBuffer());
  if (!(await signatureOk(raw, req.headers.get('x-hub-signature-256')))) return new Response('İmza geçersiz', { status: 401 });
  let body;
  try { body = JSON.parse(new TextDecoder().decode(raw)); } catch (_) { return new Response('Geçersiz istek', { status: 400 }); }

  let failed = 0, messages = 0;
  for (const entry of body?.entry || []) {
    for (const change of entry?.changes || []) {
      if (change?.field !== 'messages') continue;
      const value = change.value || {};
      const phoneId = value.metadata?.phone_number_id;
      for (const msg of value.messages || []) {
        messages++;
        const contact = (value.contacts || []).find(c => c.wa_id === msg.from) || (value.contacts || [])[0];
        try { await handleMessage(msg, contact, phoneId); } catch (e) { failed++; console.error('Mesaj işlenemedi:', msg.id, e?.message || e); }
      }
    }
  }
  if (messages) await cleanup().catch(e => console.error(e?.message || e));
  if (messages && aiKey()) await cleanupMessages().catch(e => console.error(e?.message || e));
  // Hata olursa 500 döneriz; Meta aynı bildirimi bir süre sonra yeniden gönderir.
  return failed ? new Response('Bazı mesajlar işlenemedi', { status: 500 }) : new Response('ok');
}

if (globalThis.Deno?.serve) globalThis.Deno.serve(handle);
