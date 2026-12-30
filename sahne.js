/* Siyah & Altın tasarımı: seçili aracın 3B "showroom" sahnesi ve müşteri panellerindeki küçük tırlar.
 * app.js yalnızca PCSSahne.goster / dur / kucukler çağırır. 3B kütüphane ve modeller (saha/) ancak ilk ihtiyaçta yüklenir;
 * yüklenemezse ya da cihaz WebGL desteklemezse sahne düz zeminle, panel başlıkları görselsiz çalışmaya devam eder. */
(() => {
  'use strict';
  const durum = { arac: '', canli: false };   /* canli: sahne sürekli canlandırılıyor mu */
  let kutuphane = null, T = null, modelC = null, modelD = null, bozuk = false;
  let istek = null;               /* sahnede gösterilmesi istenen son araç */
  let sahne = null;               /* kurulan büyük sahne (tek tuval, ekran yenilense de korunur) */
  let kuruluyor = null;
  const kucuk = new Map();        /* müşteri adı + rengi -> küçük tır görseli */
  let kuyrukBekliyor = false;

  /* otomatik testlerde 3B yalnızca özellikle istenince çalışır */
  function izinli() {
    if (bozuk) return false;
    if (!navigator.webdriver) return true;
    try { return localStorage.getItem('pcs-transit-yys.v1.sahne3d') === '1'; } catch (_) { return false; }
  }

  /* ---------- yükleme ---------- */
  function betik(src) {
    return new Promise((ok, red) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); red(new Error(src)); }; document.head.append(s); });
  }
  async function glb(u) {
    const j = await (await fetch(u)).json(), b = atob(j.glb), a = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new Promise((ok, red) => {
      const L = new window.GLTF3.GLTFLoader(), cib = window.createImageBitmap;
      /* güvenlik kuralı (CSP) blob: adreslerinin fetch ile okunmasına izin vermez; resimler <img> ile yüklensin */
      try { window.createImageBitmap = undefined; L.parse(a.buffer, '', ok, red); } finally { window.createImageBitmap = cib; }
    });
  }
  function hazirla(sc, s, ry, ox, oy) {
    const g = new T.Group(); sc.scale.setScalar(s); sc.rotation.y = ry; sc.position.set(ox, oy, 0); g.add(sc);
    sc.traverse(o => {
      if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; const m = o.material;
      if (m.name === 'Glass') { m.color.set('#0e1622'); m.opacity = .9; m.roughness = .02; m.metalness = 1; m.transparent = true; }
      if (m.name === 'Material') { m.color.set('#0a0b0d'); m.roughness = .25; }
      if (m.name === 'Darker_Most' || m.name === 'dark') { m.roughness = .5; m.metalness = .3; }
      if (m.name === 'Metalic' || m.name === 'Back_Trailor' || m.name === 'alumimium.001' || m.name === 'Chrome_matt.001') { m.roughness = .22; m.metalness = 1; }
    });
    return g;
  }
  function yukle() {
    if (!kutuphane) kutuphane = (async () => {
      if (!window.THREE || !window.GLTF3) await betik('saha/three-saha.js');
      T = window.THREE;
      const [c, d] = await Promise.all([glb('saha/cekici.json'), glb('saha/dorse.json')]);
      modelC = hazirla(c.scene, .1438, Math.PI / 2, 5.504, .06); modelD = hazirla(d.scene, 4.8, -Math.PI / 2, .61, -.043);
    })().catch(e => { bozuk = true; console.warn('3B sahne yüklenemedi:', e); throw e; });
    return kutuphane;
  }
  const yaziHazir = metin => document.fonts ? document.fonts.load('700 74px "PCS Barlow"', metin).catch(() => null) : Promise.resolve();

  /* ---------- ortak parçalar ---------- */
  function doku(w, h, ciz) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const isima = duraklar => doku(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); duraklar.forEach(([a, c]) => r.addColorStop(a, c)); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  function cizici(cv, golge) {
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = golge; r.shadowMap.type = T.PCFSoftShadowMap; return r;
  }
  function ortam(r) {
    const pm = new T.PMREMGenerator(r), es = new T.Scene(); es.background = new T.Color('#040404');
    const levha = (w, h, c, k, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); es.add(m); };
    levha(44, 10, '#fff3da', 2.4, [0, 20, 8]); levha(5, 18, '#ffc766', 3.2, [-22, 5, 14]); levha(5, 18, '#8fb4ff', 2.2, [24, 5, -6]); levha(36, 3, '#ffffff', 2, [0, 4, -22]); levha(30, 2, '#ffd98a', 1.4, [6, 1.5, 24]);
    const t = pm.fromScene(es, .03).texture; pm.dispose(); es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return t;
  }
  function isiklar(scene, golge) {
    const k = new T.DirectionalLight('#fff0d6', 2.1); k.position.set(10, 18, 14);
    if (golge) { k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, far: 60 }); k.shadow.radius = 5; }
    scene.add(k);
    const arka = new T.SpotLight('#ffffff', 420, 60, .7, .6, 2); arka.position.set(-12, 9, -13); arka.target.position.set(0, 2, 0); scene.add(arka, arka.target);
    const sicak = new T.SpotLight('#ffd27a', 600, 60, .6, .7, 2); sicak.position.set(16, 7, -8); sicak.target.position.set(3, 1, 0); scene.add(sicak, sicak.target);
    scene.add(new T.HemisphereLight('#8a9ac0', '#1a1206', .35));
    return arka;
  }
  /* tır bir kez kurulur; araç değişince yalnızca renk ve yazılar yenilenir. Yeni boya / doku nesnesi açılmadığı için
     gölgelendiriciler yeniden derlenmez (derleme sayfayı saniyelerce dondurabiliyordu) */
  function tirKur(cekiciRengi) {
    const g = new T.Group();
    const boya = new T.MeshPhysicalMaterial({ color: cekiciRengi, metalness: .55, roughness: .22, clearcoat: 1, clearcoatRoughness: .04 });
    const govde = new T.MeshPhysicalMaterial({ color: '#888888', metalness: .35, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
    const c = modelC.clone(true); c.traverse(o => { if (o.isMesh && o.material.name === 'Grey') o.material = boya; }); g.add(c);
    const d = modelD.clone(true); d.traverse(o => { if (o.isMesh && /^paint_trailer|^Paint_trailer_botton|^grayish/.test(o.material.name)) o.material = govde; }); g.add(d);
    const yanDoku = doku(2048, 128, () => {}), plakaDoku = doku(256, 56, () => {});
    const yanBoya = new T.MeshPhysicalMaterial({ map: yanDoku, roughness: .35, metalness: .15, clearcoat: 1 });
    const yanGeo = new T.PlaneGeometry(13.3, .95);
    [-1, 1].forEach(y => { const m = new T.Mesh(yanGeo, yanBoya); m.position.set(-1.66, 2.05, y * 1.285); m.rotation.y = y > 0 ? 0 : Math.PI; g.add(m); });
    const p = new T.Mesh(new T.PlaneGeometry(.62, .136), new T.MeshBasicMaterial({ map: plakaDoku }));
    p.position.set(8.64, .5, 0); p.rotation.y = Math.PI / 2; g.add(p);
    function giydir(a) {
      govde.color.set(a.color);
      const ad = String(a.customer || '').toLocaleUpperCase('tr-TR');
      let x = yanDoku.image.getContext('2d'); const w = 2048, h = 128;
      x.fillStyle = a.color; x.fillRect(0, 0, w, h);
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff40'); gr.addColorStop(.5, '#ffffff00'); gr.addColorStop(1, '#00000055'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#e8c46a'; x.fillRect(0, h - 10, w, 4);
      x.fillStyle = '#fff'; x.font = '700 82px "PCS Barlow", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ad, w / 2, h / 2, w - 60);
      yanDoku.needsUpdate = true;
      const plaka = String(a.plate || '').split(/\s*[/|]\s*/)[0];
      x = plakaDoku.image.getContext('2d');
      x.fillStyle = '#f4f5f2'; x.fillRect(0, 0, 256, 56); x.fillStyle = '#1f4fb8'; x.fillRect(0, 0, 26, 56);
      x.fillStyle = '#111'; x.font = '700 38px "PCS Barlow", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(plaka, (256 + 26) / 2, 30, 256 - 34);
      plakaDoku.needsUpdate = true;
    }
    return { grup: g, giydir };
  }
  const bosta = () => new Promise(ok => { if (window.requestIdleCallback) requestIdleCallback(() => ok(), { timeout: 400 }); else setTimeout(ok, 30); });
  /* gölgelendiriciler mümkünse sayfayı kilitlemeden, arka planda derlenir */
  const derle = async (R, scene, cam) => { if (R.compileAsync) await R.compileAsync(scene, cam); };

  /* ---------- büyük sahne ---------- */
  const SURE = 6000;   /* yeni araç bu kadar döner, sonra durur; fare tırın üstündeyken yine döner */
  async function sahneKur() {
    const cv = document.createElement('canvas'), R = cizici(cv, true), scene = new T.Scene();
    /* ekran kartı yoksa (yazılımla çizim) her kare çok uzun sürer ve sayfa kilitlenir: gölgesiz, düşük çözünürlükte, durağan çizilir */
    const gl = R.getContext(), bilgi = gl.getExtension('WEBGL_debug_renderer_info');
    const yazilim = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(bilgi ? String(gl.getParameter(bilgi.UNMASKED_RENDERER_WEBGL)) : '');
    R.shadowMap.enabled = !yazilim;
    R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;   /* tır ve ışıklar yerinde durur: gölge bir kez hesaplanır */
    scene.environment = ortam(R);
    const arka = isiklar(scene, !yazilim);
    const zemin = new T.Mesh(new T.CircleGeometry(30, 96), new T.MeshStandardMaterial({ color: '#070605', roughness: .46, metalness: .5, transparent: true, opacity: .93, alphaMap: isima([[0, '#ffffff'], [.55, '#e8e8e8'], [1, '#000000']]), envMapIntensity: .35 }));
    zemin.rotation.x = -Math.PI / 2; zemin.position.y = -.01; zemin.receiveShadow = true; scene.add(zemin);
    const eklemeli = (color, opacity, map) => new T.MeshBasicMaterial(Object.assign({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }, map ? { map } : null));
    const havuz = new T.Mesh(new T.PlaneGeometry(30, 13), eklemeli('#c9953a', .5, isima([[0, '#ffffff'], [.35, '#6a6a6a'], [1, '#000000']])));
    havuz.rotation.x = -Math.PI / 2; havuz.position.y = .02; scene.add(havuz);
    const yerde = (geo, mat, y) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.scale.y = .46; m.position.y = y; scene.add(m); return m; };
    const halkalar = [[10.6, .05, '#ffdc8a', .95], [11.5, .025, '#d9a93f', .55], [12.8, .015, '#d9a93f', .3]].map(([r, w, col, o]) => yerde(new T.RingGeometry(r - w, r + w, 200), eklemeli(col, o), .035));
    const yay = yerde(new T.RingGeometry(10.5, 10.72, 200, 1, 0, Math.PI * .5), eklemeli('#fff3c4', .95), .045);
    const solma = doku(4, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(.75, '#303030'); g.addColorStop(1, '#000000'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); });
    const huzmeler = [[-6, -3, '#ffe2a6'], [5, -4, '#ffe2a6'], [0, -5, '#bcd0ff']].map(([x, z, col]) => {
      const m = new T.Mesh(new T.ConeGeometry(4.2, 17, 48, 1, true), new T.MeshBasicMaterial({ color: col, alphaMap: solma, transparent: true, opacity: .075, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      m.position.set(x, 8.4, z); scene.add(m); return m;
    });
    const nokta = isima([[0, '#ffffff'], [.3, '#ffffff99'], [1, '#00000000']]);
    const N = 500, pos = new Float32Array(N * 3), tohum = [];
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) tohum.push([rnd() * 34 - 17, rnd() * 11, rnd() * 20 - 12, rnd() * 6.28]);
    const toz = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)), new T.PointsMaterial({ color: '#ffd98f', size: .09, map: nokta, transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false }));
    scene.add(toz);
    [-.93, .93].forEach(z => { const sp = new T.Sprite(new T.SpriteMaterial({ map: nokta, color: '#fff1cc', transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false })); sp.position.set(8.75, 1.02, z); sp.scale.set(.95, .95, 1); scene.add(sp); });
    const cam = new T.PerspectiveCamera(24, 2, .5, 400);
    const tir = tirKur('#eceae4'), ayna = tir.grup.clone(true);
    ayna.scale.y = -1; ayna.traverse(o => { o.castShadow = false; });
    scene.add(tir.grup, ayna);
    await derle(R, scene, cam);

    let v2Mod = false, v2Yaw = 0, v2Drag = null, v2Frame = 0;
    let anahtar = '', yer = null, hareket = false, uzerinde = false, bitis = 0, zaman = 0, kare = 0, son = 0, gorunur = true, kaydirma = 0, yavas = 0, W = 0, H = 0, oran = 0;

    function ciz() {
      const t = zaman, w = t * 2 * Math.PI / 6, k = t * 2 * Math.PI / 16;
      const aci = ((v2Mod ? 68 + v2Yaw : 57) + (v2Mod ? 16 : 6) * Math.sin(k)) * Math.PI / 180, r = 30.2 - .8 * Math.cos(k);
      cam.position.set(Math.cos(aci) * r, (v2Mod ? 4.7 : 5.9) + .3 * Math.sin(k), Math.sin(aci) * r); cam.lookAt(.25, v2Mod ? 1.9 : 1.55, 0);
      yay.rotation.z = w; halkalar.forEach((m, i) => { m.material.opacity = [.95, .55, .3][i] * (.82 + .18 * Math.sin(w * 2 - i)); });
      huzmeler.forEach((m, i) => { m.rotation.z = .12 * Math.sin(k + i * 2); });
      tohum.forEach((q, i) => { pos[i * 3] = q[0] + .35 * Math.sin(w + q[3]); pos[i * 3 + 1] = (q[1] + t * .9) % 11; pos[i * 3 + 2] = q[2]; });
      toz.geometry.attributes.position.needsUpdate = true;
      R.render(scene, cam);
    }
    // In Signature V2, dragging the canvas orbits the actual truck, even
    // when automatic animation is disabled. Other themes keep their behavior.
    cv.addEventListener('pointerdown', e=>{if(!v2Mod||e.button!==0)return;v2Drag={id:e.pointerId,x:e.clientX};cv.setPointerCapture?.(e.pointerId);cv.classList.add('sig2-dragging');});
    cv.addEventListener('pointermove', e=>{if(!v2Mod||!v2Drag||e.pointerId!==v2Drag.id)return;v2Yaw+=(e.clientX-v2Drag.x)*.36;v2Drag.x=e.clientX;if(!v2Frame)v2Frame=requestAnimationFrame(()=>{v2Frame=0;if(yer?.isConnected)ciz();});});
    const dragBitir=()=>{v2Drag=null;cv.classList.remove('sig2-dragging');};
    for(const tip of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(tip,dragBitir);
    /* tuvali bulunduğu yere ve iki yandaki panellerin arasındaki boşluğa göre ayarlar */
    function sigdir() {
      if (!yer || !yer.isConnected) return false;
      const k = yer.getBoundingClientRect(); if (!k.width || !k.height) return false;
      const w = Math.round(k.width), h = Math.round(k.height), o = yazilim ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      /* ölçü değişmediyse tuval yeniden ayrılmaz */
      if (w !== W || h !== H || o !== oran) { W = w; H = h; oran = o; R.setPixelRatio(o); R.setSize(W, H, false); }
      const kap = yer.parentElement, sol = kap.querySelector('.sahne-sol'), sag = kap.querySelector('.sahne-sag');
      const l = sol ? Math.max(0, sol.getBoundingClientRect().right - k.left) : 0, sg = sag ? Math.max(0, k.right - sag.getBoundingClientRect().left) : 0;
      const v2 = kap.classList.contains('sig2-scene');
      v2Mod = v2;
      // V2 has a photographic empty showroom. Only the real model is drawn
      // over it; the original procedural stage remains intact in other themes.
      [zemin,havuz,yay,toz,ayna,...halkalar,...huzmeler].forEach(m=>{m.visible=!v2;});
      const bosluk = Math.max(260, W - l - sg), olcek = Math.max(1, (v2 ? 1.85 : 1.38) * H / bosluk);
      cam.aspect = W / H;
      if(v2){cam.clearViewOffset();cam.fov=Math.max(15.5,2*Math.atan(Math.tan(23*Math.PI/180)/cam.aspect)*180/Math.PI);}
      else {cam.fov=2*Math.atan(Math.tan(12*Math.PI/180)*olcek)*180/Math.PI;cam.setViewOffset(W,H,(sg-l)/2,0,W,H);}
      cam.updateProjectionMatrix();
      return true;
    }
    function dongu(simdi) {
      kare = 0;
      if (!hareket || !gorunur || !yer || !yer.isConnected || (!uzerinde && simdi > bitis)) { durum.canli = false; return; }
      kare = requestAnimationFrame(dongu);
      if (document.hidden || simdi - kaydirma < 160 || simdi - son < 32) return;
      /* cihaz yetişemiyorsa (art arda çok geç kare) hareketi bırak, durağan görüntü kalsın */
      if (son && simdi - son > 140 && simdi - kaydirma > 1000) { if (++yavas > 5) { hareket = durum.canli = false; return; } } else yavas = 0;
      zaman += (son ? Math.min(100, simdi - son) : 33) / 1000; son = simdi; ciz();
    }
    function oynat() {
      if (kare || !hareket || !gorunur || !yer || (!uzerinde && performance.now() > bitis)) return;
      son = 0; durum.canli = true; kare = requestAnimationFrame(dongu);
    }
    /* fare tırın üstünde mi (iki yandaki paneller sayılmaz) */
    const fare = u => { if (u === uzerinde) return; uzerinde = u; if (u) oynat(); else bitis = performance.now() + 1500; };
    document.addEventListener('pointerover', e => { const t = e.target; fare(!!t.closest?.('.sahne') && !t.closest('.sahne-sol, .sahne-sag')); }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => fare(false));
    const boyutGozcu = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (yer && sigdir()) ciz(); }) : null;
    const gorusGozcu = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(l => { gorunur = l[l.length - 1].isIntersecting; if (gorunur) oynat(); }) : null;
    addEventListener('scroll', () => { kaydirma = performance.now(); }, { passive: true, capture: true });

    return {
      goster(hedef, arac, hareketli) {
        const tasindi = cv.parentNode !== hedef;
        yer = hedef; hareket = !!hareketli && !yazilim && !matchMedia('(prefers-reduced-motion: reduce)').matches && yavas <= 5; gorunur = true;
        if (tasindi) { yer.append(cv); boyutGozcu?.disconnect(); boyutGozcu?.observe(yer); gorusGozcu?.disconnect(); gorusGozcu?.observe(yer); }
        const yeni = arac.plate + '|' + arac.customer, tam = yeni + '|' + arac.color;
        if (tam !== anahtar) { tir.giydir(arac); arka.color.set(arac.color); anahtar = tam; bitis = performance.now() + SURE; }
        if (!hareket) durum.canli = false;
        if (sigdir()) { ciz(); durum.arac = yeni; if(v2Mod){ const root=yer.parentElement;root.classList.add('sig2-3d-ready');root.querySelector('.sig2-3d-status')?.remove(); } }
        oynat();
      },
      dur() { dragBitir();if(v2Frame)cancelAnimationFrame(v2Frame);v2Frame=0; if (kare) cancelAnimationFrame(kare); kare = 0; yer = null; uzerinde = false; durum.canli = false; boyutGozcu?.disconnect(); gorusGozcu?.disconnect(); cv.remove(); }
    };
  }

  /* ---------- müşteri panellerindeki küçük tırlar ---------- */
  const anahtarOf = img => img.dataset.ad + '|' + img.dataset.renk;
  function kucukleriYaz() {
    document.querySelectorAll('img[data-kamyon]').forEach(img => { const g = kucuk.get(anahtarOf(img)); if (g && img.getAttribute('src') !== g) img.src = g; });
  }
  let kucukSahne = null;
  async function kucukKur() {
    const cv = document.createElement('canvas'), r = cizici(cv, false); r.setPixelRatio(1.5); r.setSize(340, 120, false);
    const scene = new T.Scene(); scene.environment = ortam(r);
    const arka = isiklar(scene, false), tir = tirKur('#e8e8ee'); scene.add(tir.grup);
    const cam = new T.PerspectiveCamera(13, 340 / 120, 1, 300), a = 60 * Math.PI / 180;
    cam.position.set(Math.cos(a) * 36, 7.4, Math.sin(a) * 36); cam.lookAt(.1, 1.8, 0);
    await derle(r, scene, cam);
    return { cv, r, scene, arka, tir, cam };
  }
  async function kucukleriUret() {
    if (kuyrukBekliyor) return;
    kuyrukBekliyor = true;
    try {
      await yukle();
      const eksik = () => [...document.querySelectorAll('img[data-kamyon]')].filter(i => !kucuk.has(anahtarOf(i)));
      let liste = eksik(); if (!liste.length) return;
      await yaziHazir(liste.map(i => i.dataset.ad.toLocaleUpperCase('tr-TR')).join(' ') + ' 0123456789');
      await bosta();
      const k = kucukSahne || (kucukSahne = await kucukKur());
      /* boş anlarda, her turda bir görsel: ekran donmasın */
      while ((liste = eksik()).length) {
        const img = liste[0], renk = img.dataset.renk;
        k.arka.color.set(renk); k.tir.giydir({ plate: '', customer: img.dataset.ad, color: renk });
        k.r.render(k.scene, k.cam); kucuk.set(anahtarOf(img), k.cv.toDataURL('image/png')); kucukleriYaz();
        await bosta();
      }
    } catch (e) { bozuk = true; console.warn('3B görseller çizilemedi:', e); }
    finally { kuyrukBekliyor = false; }
  }

  /* kurulum sürerken ekran yenilenmiş olabilir: her zaman son istek uygulanır */
  function v2Hata(hedef) {const root=hedef?.closest('.sig2-scene');if(!root)return;root.classList.remove('sig2-3d-ready');root.classList.add('sig2-3d-failed');const durumYazi=root.querySelector('.sig2-3d-status');if(durumYazi)durumYazi.textContent='3B kullanılamıyor · Fotoğraf gösteriliyor';}
  function uygula() {
    if (!sahne || !istek || !istek.yer.isConnected) return;
    try { sahne.goster(istek.yer, istek.arac, istek.hareketli); }
    catch (e) { bozuk = true; v2Hata(istek?.yer); console.warn('3B sahne açılamadı:', e); }
  }

  window.PCSSahne = {
    durum,
    goster(yer, arac, hareketli) {
      istek = { yer, arac, hareketli };
      if (!izinli()) { v2Hata(yer); return; }
      if (sahne) { uygula(); return; }
      /* sahne bir kez, sayfa boşaldığında kurulur */
      if (!kuruluyor) kuruluyor = yukle().then(() => yaziHazir(String(arac.customer || '').toLocaleUpperCase('tr-TR') + ' ' + arac.plate)).then(bosta).then(sahneKur)
        .then(x => { sahne = x; uygula(); }).catch(e => { bozuk = true; v2Hata(istek?.yer); console.warn('3B sahne açılamadı:', e); });
    },
    dur() { istek = null; sahne?.dur(); },
    kucukler(imgs) {
      const gorunen = [...imgs].filter(i => i.getClientRects().length);
      if (!gorunen.length) return;
      kucukleriYaz();
      if (izinli() && gorunen.some(i => !kucuk.has(anahtarOf(i)))) kucukleriUret();
    }
  };
})();
