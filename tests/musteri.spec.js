// Müşteri sayfası (musteri.html?k=ANAHTAR): müşteri yalnızca kendi araçlarının giriş / çıkış saatlerini görür.
// Gerçek Supabase yerine tests/stub-vendor.js kullanılır (customer_board fonksiyonunun sade karşılığı).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const STUB = fs.readFileSync(path.join(__dirname, 'stub-vendor.js'), 'utf8');
const NOW = new Date('2026-09-23T07:00:00Z');   // 23 Eylül 2026 Çarşamba 10:00 (İstanbul)

const visit = (id, plate, customer, date, extra = {}) => ({
  id, plate, customer, declaration: 'GİZLİ-BEYANNAME', carrier: 'GİZLİ NAKLİYECİ', registration: '15400 KG', visit_date: date, visit_time: '08:00',
  note: 'GİZLİ NOT', onsite: false, t1: false, done: false, onsite_at: null, done_at: null, exit_at: null, ...extra
});

function sample() {
  return [
    visit('a1', '34 ABC 123 - 34 DEF 456', 'BULTRANS', '2026-09-23', { onsite: true, t1: true, done: true, onsite_at: '2026-09-23T05:05:00Z', done_at: '2026-09-23T06:30:00Z', exit_at: '2026-09-23T07:00:00Z' }),
    visit('a2', '06 KL 4567', 'bultrans ', '2026-09-23', { visit_time: '09:30', onsite: true, onsite_at: '2026-09-23T06:40:00Z' }),
    visit('a3', 'CB 1234 AB', 'BULTRANS', '2026-09-24'),
    visit('a4', '35 NM 902', 'BULTRANS', '2026-09-10', { onsite: true, done: true, onsite_at: '2026-09-10T05:00:00Z', done_at: '2026-09-10T08:00:00Z', exit_at: '2026-09-10T09:00:00Z' }),
    visit('b1', 'PB 5678 CD', 'TORNADO', '2026-09-23', { onsite: true, onsite_at: '2026-09-23T05:00:00Z' })
  ];
}

async function openPage(page, cfg = {}, url = '/musteri.html?k=tok1') {
  await page.route('**/vendor.js', route => route.fulfill({ body: STUB, contentType: 'text/javascript' }));
  await page.addInitScript(c => { window.__PCS_STUB = c; }, { session: false, data: { registry: [], visits: sample() }, custLinks: { tok1: 'BULTRANS' }, ...cfg });
  const problems = [];
  page.on('pageerror', e => problems.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  await page.clock.install({ time: NOW });
  await page.goto(url);
  return problems;
}

test.use({ serviceWorkers: 'block' });

test('müşteri sayfası: yalnızca kendi araçları, giriş / işlem / çıkış saatleri ve kalma süresi görünür', async ({ page }) => {
  const problems = await openPage(page);
  await expect(page.locator('h1')).toHaveText('BULTRANS');
  const rows = page.locator('tbody tr');
  await expect(rows).toHaveCount(2);                                        // varsayılan: son 7 gün; 10 Eylül ve 24 Eylül araçları dışarıda
  // çıkış yapmış araç: iki plaka ayrı etiketlerde, saatler İstanbul saatiyle
  const first = rows.filter({ hasText: '34 ABC 123' });
  await expect(first.locator('.plate')).toHaveText(['34 ABC 123', '34 DEF 456']);
  await expect(first).toContainText('Çıkış yaptı');
  await expect(first.locator('td[data-l="Tesis giriş"]')).toContainText('08:05');
  await expect(first.locator('td[data-l="İşlem bitti"]')).toContainText('09:30');
  await expect(first.locator('td[data-l="Tesis çıkış"]')).toContainText('10:00');
  await expect(first.locator('td[data-l="Kalma"]')).toContainText('1 sa 55 dk');
  // şu an tesiste olan araç: içeride süresi sayılır
  const inside = rows.filter({ hasText: '06 KL 4567' });
  await expect(inside).toContainText('Tesiste');
  await expect(inside.locator('td[data-l="İçeride"]')).toContainText('20 dk');
  // gizli bilgiler ve başka müşteri sayfada hiç yok
  const html = await page.content();
  for (const gizli of ['GİZLİ', 'TORNADO', 'PB 5678 CD', '15400']) expect(html).not.toContain(gizli);
  expect(problems).toEqual([]);
});

test('müşteri sayfası: tarih aralığı seçilir; geçersiz ya da eksik link anlaşılır uyarı verir', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await page.locator('[data-p="bugun"]').click();
  await expect(page.locator('tbody tr')).toHaveCount(2);
  const call = await page.evaluate(() => window.__calls.filter(c => c.rpc === 'customer_board').pop().params);
  expect(call).toMatchObject({ p_token: 'tok1', p_from: '2026-09-23', p_to: '2026-09-23' });
  await page.locator('[data-p="ay"]').click();
  await expect(page.locator('tbody tr')).toHaveCount(3);                    // 10 Eylül araç artık ay içinde
  await expect(page.locator('.kpi', { hasText: 'Çıkış yapan' })).toContainText('2');
  await expect(page.locator('.kpi', { hasText: 'Şu an tesiste' })).toContainText('1');
  await expect(page.locator('.kpi', { hasText: 'Ortalama kalma' })).toContainText('2 sa 58 dk');   // (115 dk + 240 dk) / 2 = 177,5 → 178 dk
  // tarih seç: bitiş yarına uzatılınca gelecek araç "Bekleniyor" olarak görünür
  await page.locator('[data-p="ozel"]').click();
  await page.locator('#dt').fill('2026-09-24');
  await expect(page.locator('tbody tr').filter({ hasText: 'CB 1234 AB' })).toContainText('Bekleniyor');
});

test('müşteri sayfası: yanlış link, eksik link ve kurulmamış sistem', async ({ page, browser }) => {
  await openPage(page, {}, '/musteri.html?k=yanlis');
  await expect(page.locator('.msg h2')).toHaveText('Bu link geçersiz');
  await expect(page.locator('body')).not.toContainText('BULTRANS');
  const p2 = await browser.newPage();
  await openPage(p2, {}, '/musteri.html');
  await expect(p2.locator('.msg h2')).toHaveText('Link eksik');
  await p2.close();
  const p3 = await browser.newPage();
  await openPage(p3, { missing: ['customer-link'] });
  await expect(p3.locator('.msg h2')).toHaveText('Sayfa henüz hazır değil');
  await p3.close();
});

test('müşteri sayfası: işlemi bitip ertesi gün saat 10:00’dan sonra çıkan araçta 10:00’dan ne kadar sonra çıktığı yazar', async ({ page }) => {
  // saatler UTC yazılır; İstanbul = UTC+3. Şimdi: 23 Eylül 10:00
  const v = (id, plate, done, exit) => visit(id, plate, 'BULTRANS', '2026-09-21', { onsite: true, done: true, onsite_at: '2026-09-21T05:00:00Z', done_at: done, exit_at: exit });
  const visits = [
    v('g1', '34 AAA 001', '2026-09-21T14:30:00Z', '2026-09-22T10:45:00Z'),   // ertesi gün 13:45
    v('g2', '34 AAA 002', '2026-09-21T13:00:00Z', '2026-09-22T06:15:00Z'),   // ertesi gün 09:15: süre dolmadan
    v('g3', '34 AAA 003', '2026-09-21T13:00:00Z', '2026-09-22T07:00:00Z'),   // tam 10:00
    v('g4', '34 AAA 004', '2026-09-21T12:00:00Z', '2026-09-23T06:00:00Z'),   // iki gün sonra 09:00
    v('g5', '34 AAA 005', '2026-09-21T08:00:00Z', '2026-09-21T09:00:00Z'),   // aynı gün
    v('g6', '34 AAA 006', '2026-09-21T08:00:00Z', null)                      // hâlâ içeride
  ];
  const problems = await openPage(page, { data: { registry: [], visits } });
  const row = p => page.locator('tbody tr', { hasText: p }), exit = p => row(p).locator('td[data-l="Tesis çıkış"] .late');
  await expect(page.locator('tbody tr')).toHaveCount(6);
  await expect(exit('34 AAA 001')).toBeVisible();
  await expect(exit('34 AAA 001')).toHaveText('Saat 10:00’dan 3 sa 45 dk sonra çıktı');
  await expect(exit('34 AAA 004')).toHaveText('Saat 10:00’dan 23 saat sonra çıktı');
  for (const p of ['34 AAA 002', '34 AAA 003', '34 AAA 005', '34 AAA 006']) await expect(row(p).locator('.late')).toHaveCount(0);
  await expect(row('34 AAA 001').locator('td.lt')).toBeHidden();
  // telefonda ibare kartın altında, satır genişliğinde bir kez görünür
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(exit('34 AAA 001')).toBeHidden();
  const wide = row('34 AAA 001').locator('td.lt .late');
  await expect(wide).toBeVisible();
  await expect(wide).toHaveText('Saat 10:00’dan 3 sa 45 dk sonra çıktı');
  expect((await wide.boundingBox()).width).toBeGreaterThan(300);
  expect(problems).toEqual([]);
});
