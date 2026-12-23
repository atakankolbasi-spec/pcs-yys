/* Müşteri sayfası: musteri.html?k=ANAHTAR
   Müşteri kendi araçlarının tesis giriş, işlem bitti ve çıkış saatlerini görür. Giriş gerekmez; yalnızca o müşterinin
   plaka / tarih / durum / saat bilgileri gelir (supabase/musteri-linki-kantar-kurulumu.sql > customer_board). Sayfa dakikada bir yenilenir. */
(function () {
  'use strict';
  const root = document.getElementById('p');
  const KEY = (new URLSearchParams(location.search).get('k') || '').trim();
  const client = window.createPCSClient('https://ollrccfqiqilbflanuik.supabase.co', 'sb_publishable_BV4TQSJ5lCNyTdRZV-Ouvg_bDOzBNQk');
  const TZ = 'Europe/Istanbul';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dayF = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });
  const timeF = new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const istToday = () => dayF.format(new Date());
  const hm = iso => timeF.format(new Date(iso));
  const dm = d => d.slice(8, 10) + '.' + d.slice(5, 7);
  const dmy = d => dm(d) + '.' + d.slice(0, 4);
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const monthStart = d => d.slice(0, 8) + '01';
  const dur = min => {
    if (min == null || min < 0) return '—';
    const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = Math.round(min % 60);
    return d ? `${d} gün ${h} sa` : h ? `${h} sa ${String(m).padStart(2, '0')} dk` : `${m} dk`;
  };
  const PRESETS = [['bugun', 'Bugün'], ['7', 'Son 7 gün'], ['ay', 'Bu ay'], ['gecen', 'Geçen ay'], ['ozel', 'Tarih seç']];
  const S = { preset: '7', from: '', to: '', data: null, err: '', fatal: '', loading: false, at: null };

  function range(preset) {
    const t = istToday();
    if (preset === 'bugun') return [t, t];
    if (preset === 'ay') return [monthStart(t), t];
    if (preset === 'gecen') { const e = addDays(monthStart(t), -1); return [monthStart(e), e]; }
    return [addDays(t, -6), t];
  }

  const plates = p => String(p || '').split(/\s+[-–|/]\s+/).filter(Boolean).map(x => `<span class="plate">${esc(x)}</span>`).join('') || '<span class="nil">—</span>';
  // saatin altındaki gün yalnızca geliş gününden farklıysa yazılır (gece geçen işlemlerde kafa karışmasın)
  const tcell = (iso, l, vdate, extra = '') => {
    if (!iso) return `<td data-l="${l}"><span class="nil">—</span></td>`;
    const d = dayF.format(new Date(iso));
    return `<td data-l="${l}"><span class="t">${esc(hm(iso))}${d !== vdate ? `<small>${esc(dmy(d))}</small>` : ''}</span>${extra}</td>`;
  };

  // İşlemi biten araç ertesi gün saat 10:00'dan sonra çıktıysa 10:00'dan ne kadar sonra çıktığı yazılır (Türkiye saati UTC+3)
  function lateText(v) {
    if (!v.done_at || !v.exit_at) return '';
    const limit = Date.parse(addDays(dayF.format(new Date(v.done_at)), 1) + 'T10:00:00+03:00');
    const m = Math.floor((Date.parse(v.exit_at) - limit) / 60000);
    if (!(m > 0)) return '';
    const h = Math.floor(m / 60), k = m % 60;
    return `Saat 10:00’dan ${h ? (k ? `${h} sa ${k} dk` : `${h} saat`) : `${k} dk`} sonra çıktı`;
  }

  function status(v, today) {
    if (v.exit_at) return ['c-out', 'Çıkış yaptı'];
    if (v.onsite_at || v.onsite) return v.done ? ['c-done', 'İşlemler bitti'] : v.t1 ? ['c-t1', 'T1 yazıldı'] : ['c-on', 'Tesiste'];
    return v.visit_date > today ? ['c-wait', 'Bekleniyor'] : ['c-wait', 'Gelmedi'];
  }
  function stay(v, nowMs) {
    if (!v.onsite_at) return null;
    const end = v.exit_at ? Date.parse(v.exit_at) : nowMs;
    return Math.round((end - Date.parse(v.onsite_at)) / 60000);
  }

  function rowHtml(v, today, nowMs) {
    const [cls, label] = status(v, today), mins = stay(v, nowMs), live = v.onsite_at && !v.exit_at;
    const late = lateText(v), badge = late ? `<span class="late">${esc(late)}</span>` : '';   // telefonda satırın altında, ayrı hücrede
    return `<tr><td class="pl"><div class="plates">${plates(v.plate)}</div><span class="chip ${cls}"><i></i>${esc(label)}</span></td>
      <td class="dt">${esc(dmy(v.visit_date))}</td>
      ${tcell(v.onsite_at, 'Tesis giriş', v.visit_date)}${tcell(v.done_at, 'İşlem bitti', v.visit_date)}${tcell(v.exit_at, 'Tesis çıkış', v.visit_date, badge)}
      <td data-l="${live ? 'İçeride' : 'Kalma'}">${mins == null ? '<span class="nil">—</span>' : `<span class="t">${esc(dur(mins))}</span>`}</td>${late ? `<td class="lt">${badge}</td>` : ''}</tr>`;
  }

  function kpis(rows, nowMs) {
    const inside = rows.filter(v => v.onsite_at && !v.exit_at).length, out = rows.filter(v => v.exit_at).length;
    const st = rows.filter(v => v.onsite_at && v.exit_at).map(v => stay(v, nowMs)).filter(x => x != null && x >= 0);
    const avg = st.length ? Math.round(st.reduce((a, b) => a + b, 0) / st.length) : null;
    return `<div class="kpis"><div class="kpi"><span>Araç</span><b>${rows.length}</b></div><div class="kpi on"><span>Şu an tesiste</span><b>${inside}</b></div>
      <div class="kpi out"><span>Çıkış yapan</span><b>${out}</b></div><div class="kpi"><span>Ortalama kalma</span><b style="font-size:${avg == null ? 28 : 22}px;padding-top:${avg == null ? 0 : 5}px">${avg == null ? '—' : esc(dur(avg))}</b></div></div>`;
  }

  function draw() {
    const d = S.data;
    if (S.fatal) { root.innerHTML = `<header class="top"><div class="top-in"><div class="mark">PCS</div><div><b>PCS TRANSİT</b><small>Araç giriş – çıkış takibi</small></div></div></header><div class="msg"><h2>${esc(S.fatal[0])}</h2><p>${esc(S.fatal[1])}</p></div>`; return; }
    const rows = d ? d.visits : [], today = d ? d.today : istToday(), nowMs = d ? Date.parse(d.now) : Date.now();
    const seg = PRESETS.map(([k, l]) => `<button type="button" data-p="${k}" class="${S.preset === k ? 'on' : ''}">${l}</button>`).join('');
    const dates = S.preset === 'ozel'
      ? `<span class="dates"><input type="date" id="df" value="${esc(S.from)}" max="${esc(addDays(today, 7))}" aria-label="Başlangıç"> – <input type="date" id="dt" value="${esc(S.to)}" max="${esc(addDays(today, 7))}" aria-label="Bitiş"></span>`
      : `<span class="dates">${esc(dmy(S.from || today))}${(S.to || today) !== (S.from || today) ? ' – ' + esc(dmy(S.to || today)) : ''}</span>`;
    const table = rows.length
      ? `<div class="card"><table><thead><tr><th>Plaka</th><th>Tarih</th><th>Tesis giriş</th><th>İşlem bitti</th><th>Tesis çıkış</th><th>Kalma</th></tr></thead><tbody>${rows.map(v => rowHtml(v, today, nowMs)).join('')}</tbody></table></div>`
      : `<div class="card"><div class="empty">${d ? 'Bu tarih aralığında araç kaydı yok.' : 'Yükleniyor…'}</div></div>`;
    root.innerHTML = `<header class="top"><div class="top-in"><div class="mark">PCS</div><div><b>PCS TRANSİT</b><small>Araç giriş – çıkış takibi</small></div><div class="sp"></div>
        <button type="button" class="btn" data-act="refresh" aria-label="Yenile">⟳ <span>Yenile</span></button><button type="button" class="btn" data-act="print" aria-label="Yazdır">⎙ <span>Yazdır</span></button></div></header>
      <main class="wrap${S.loading ? ' load' : ''}"><h1>${esc(d ? d.customer : '')}</h1><p class="sub">Tesisimizdeki araçlarınızın giriş ve çıkış saatleri.</p>
      ${kpis(rows, nowMs)}<div class="bar"><div class="seg" role="group" aria-label="Tarih aralığı">${seg}</div>${dates}</div>${table}
      <p class="foot">${S.err ? `<b>${esc(S.err)}</b><br>` : ''}Saatler Türkiye saatidir. Sayfa dakikada bir kendiliğinden yenilenir${S.at ? ` · son güncelleme ${esc(S.at)}` : ''}.<br>
      “İşlem bitti”: gümrük işlemlerinin tamamlandığı saat. “Tesis çıkış”: aracın kapıdan çıktığı saat. Soru ve itirazlarınız için PCS TRANSİT ile iletişime geçin.</p></main>`;
  }

  async function load() {
    if (S.loading || !KEY) return;
    S.loading = true;
    const [f, t] = S.preset === 'ozel' ? [S.from, S.to] : range(S.preset);
    if (S.preset !== 'ozel') { S.from = f; S.to = t; }
    if (S.data) draw();
    try {
      const { data, error } = await client.rpc('customer_board', { p_token: KEY, p_from: f, p_to: t });
      if (error) throw error;
      S.data = data; S.err = ''; S.at = new Date().toLocaleTimeString('tr-TR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (e) {
      const code = e && e.code, msg = String((e && e.message) || '');
      if (code === '42501') S.fatal = ['Bu link geçersiz', 'Link yenilenmiş ya da kapatılmış olabilir. Güncel linki PCS TRANSİT’ten isteyin.'];
      else if (code === 'PGRST202') S.fatal = ['Sayfa henüz hazır değil', 'Bu özellik kurulum bekliyor. Lütfen PCS TRANSİT ile iletişime geçin.'];
      else if (code === '22023') S.err = msg;
      else S.err = 'Bağlantı kurulamadı; birkaç saniye içinde yeniden denenecek.';
    }
    S.loading = false;
    draw();
  }

  if (!KEY) { S.fatal = ['Link eksik', 'Bu sayfa yalnızca size gönderilen özel linkle açılır. Linkin tamamını açtığınızdan emin olun.']; draw(); return; }
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'), a = e.target.closest('[data-act]');
    if (p) { S.preset = p.dataset.p; if (S.preset === 'ozel' && !S.from) { [S.from, S.to] = range('7'); } load(); return; }
    if (a && a.dataset.act === 'refresh') load();
    if (a && a.dataset.act === 'print') window.print();
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'df') S.from = e.target.value;
    else if (e.target.id === 'dt') S.to = e.target.value;
    else return;
    if (S.from && S.to) { if (S.to < S.from) S.to = S.from; load(); }
  });
  draw();
  load();
  setInterval(() => { if (!document.hidden) load(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
