/* Unmei /denemeajan yılbaşı süsü v1.1.0 (16 Ara 2026): mürekkep girlandası + altı kollu kar taneleri.
 * Kapı (hata olursa KAPALI): yol /denemeajan (harf büyüklüğü ve sondaki / serbest) + globalModel.isAuthenticated === true
 * + member.memberId listede. Kapı geçilmezse sayfaya hiçbir şey eklenmez.
 * Ağ isteği yok, depolama/çerez yazımı yok, sepet/sipariş/dataLayer'a dokunulmaz. Süs ve kar Shadow DOM içinde, site CSS'inden etkilenmez.
 * Tasarım kaynağı: unmei_yilbasi_2026-12/tasarim/ (SVG'ler birebir; yalnız id/sınıf adlarına umz-yb- öneki eklendi). */
(function (W, D) {
  'use strict';
  try {
    if (!W || !D || W.__UMZ_YB) return;
    var UYELER = [14930, 9429, 9586];

    var kapiAcik = (function () {
      try {
        var yol = String((W.location && W.location.pathname) || '').toLowerCase().replace(/\/+$/, '');
        if (yol !== '/denemeajan') return false;
        var g = W.globalModel;
        if (!g || typeof g !== 'object' || g.isAuthenticated !== true) return false;
        var m = g.member;
        if (!m || typeof m !== 'object') return false;
        var no = m.memberId;
        if (typeof no === 'string' && /^\d{1,9}$/.test(no)) no = +no;
        return typeof no === 'number' && no > 0 && UYELER.indexOf(no) >= 0;
      } catch (e) { return false; }
    })();
    if (!kapiAcik) return;
    if (D.querySelector('.umz-yb-girlanda,.umz-yb-kar')) return;
    W.__UMZ_YB = true;

    var golgeVar = typeof D.createElement('div').attachShadow === 'function';
    if (!golgeVar) return;

    var hm = null;
    try { hm = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : null; } catch (e) { hm = null; }
    function hareketsiz() { try { return !!(hm && hm.matches); } catch (e) { return true; } }

    /* ---------------- Girlanda ---------------- */
    var SVG_M = '<svg class="umz-yb-m" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" width="1200" height="120" aria-hidden="true" focusable="false"><defs><symbol id="umz-yb-gm-uc" viewBox="0 0 24 42"><circle cx="12" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><rect x="8.5" y="5" width="7" height="4" rx="1" fill="#b8935a"/><path d="M4 13c0-3 3-4 8-4s8 1 8 4v5c0 7-5 13-8 22-3-9-8-15-8-22z" fill="#cf0124"/><path d="M4.6 15c2 1.4 4.4 2 7.4 2s5.4-.6 7.4-2" fill="none" stroke="#9e011c" stroke-width=".9"/><circle cx="12" cy="22" r="1.7" fill="#f6efe4"/><path d="M12 23.7V37" stroke="#f6efe4" stroke-width=".9" stroke-linecap="round"/></symbol><symbol id="umz-yb-gm-mur" viewBox="0 0 28 42"><circle cx="14" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><rect x="9" y="5" width="10" height="7" rx="1.5" fill="#b8935a"/><path d="M9.5 12h9v2.5c5 1 8 4 8 8V35c0 2.8-2.2 5-5 5H6.5c-2.8 0-5-2.2-5-5V22.5c0-4 3-7 8-8z" fill="#1f2b3d"/><rect x="1.5" y="24" width="25" height="8" fill="#f6efe4"/><rect x="12" y="26" width="4" height="4" fill="#cf0124"/><path d="M5 20c-.8 1.5-1 3-1 4" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/></symbol><symbol id="umz-yb-gm-kare" viewBox="0 0 20 30"><circle cx="10" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><path d="M10 5v8" stroke="#b8935a" stroke-width="1"/><rect x="3" y="13" width="14" height="14" fill="#cf0124"/><path d="M17 13v14H3z" fill="#9e011c" fill-opacity=".35"/></symbol><symbol id="umz-yb-gm-top" viewBox="0 0 28 38"><circle cx="14" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><rect x="10" y="5" width="8" height="5" rx="1" fill="#b8935a"/><circle cx="14" cy="24" r="13" fill="#cf0124"/><path d="M25.5 30a13 13 0 0 1-21.6 2.6A13 13 0 0 0 25.5 30z" fill="#9e011c"/><path d="M7.5 19.5a8 8 0 0 1 5-4.6" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/></symbol></defs><path d="M4 8Q122 44 240 8Q360 44 480 8Q600 44 720 8Q840 44 960 8Q1078 44 1196 8Q1078 47.5 960 8Q840 47.5 720 8Q600 47.5 480 8Q360 47.5 240 8Q122 47.5 4 8Z" fill="#1f2b3d"/><g fill="#1f2b3d"><circle cx="240" cy="8" r="2.3"/><circle cx="480" cy="8" r="2.3"/><circle cx="720" cy="8" r="2.3"/><circle cx="960" cy="8" r="2.3"/></g><g class="umz-yb-sw" style="--i:0"><path d="M122 27.2V38.2" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gm-top" x="105.2" y="37.2" width="33.6" height="45.6"/></g><g class="umz-yb-sw" style="--i:1"><path d="M360 27.2V60.2" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gm-uc" x="345.6" y="59.2" width="28.8" height="50.4"/></g><g class="umz-yb-sw" style="--i:2"><path d="M600 27.2V46.2" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gm-kare" x="588" y="45.2" width="24" height="36"/></g><g class="umz-yb-sw" style="--i:3"><path d="M840 27.2V56.2" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gm-mur" x="823.2" y="55.2" width="33.6" height="50.4"/></g><g class="umz-yb-sw" style="--i:4"><path d="M1078 27.2V42.2" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gm-top" x="1061.2" y="41.2" width="33.6" height="45.6"/></g></svg>';
    var SVG_T = '<svg class="umz-yb-t" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 100" width="390" height="100" aria-hidden="true" focusable="false"><defs><symbol id="umz-yb-gt-uc" viewBox="0 0 24 42"><circle cx="12" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><rect x="8.5" y="5" width="7" height="4" rx="1" fill="#b8935a"/><path d="M4 13c0-3 3-4 8-4s8 1 8 4v5c0 7-5 13-8 22-3-9-8-15-8-22z" fill="#cf0124"/><path d="M4.6 15c2 1.4 4.4 2 7.4 2s5.4-.6 7.4-2" fill="none" stroke="#9e011c" stroke-width=".9"/><circle cx="12" cy="22" r="1.7" fill="#f6efe4"/><path d="M12 23.7V37" stroke="#f6efe4" stroke-width=".9" stroke-linecap="round"/></symbol><symbol id="umz-yb-gt-mur" viewBox="0 0 28 42"><circle cx="14" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><rect x="9" y="5" width="10" height="7" rx="1.5" fill="#b8935a"/><path d="M9.5 12h9v2.5c5 1 8 4 8 8V35c0 2.8-2.2 5-5 5H6.5c-2.8 0-5-2.2-5-5V22.5c0-4 3-7 8-8z" fill="#1f2b3d"/><rect x="1.5" y="24" width="25" height="8" fill="#f6efe4"/><rect x="12" y="26" width="4" height="4" fill="#cf0124"/><path d="M5 20c-.8 1.5-1 3-1 4" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/></symbol><symbol id="umz-yb-gt-top" viewBox="0 0 28 38"><circle cx="14" cy="3" r="2" fill="none" stroke="#b8935a" stroke-width="1.2"/><rect x="10" y="5" width="8" height="5" rx="1" fill="#b8935a"/><circle cx="14" cy="24" r="13" fill="#cf0124"/><path d="M25.5 30a13 13 0 0 1-21.6 2.6A13 13 0 0 0 25.5 30z" fill="#9e011c"/><path d="M7.5 19.5a8 8 0 0 1 5-4.6" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/></symbol></defs><path d="M3 7Q66.5 38 130 7Q195 38 260 7Q323.5 38 387 7Q323.5 41.5 260 7Q195 41.5 130 7Q66.5 41.5 3 7Z" fill="#1f2b3d"/><g fill="#1f2b3d"><circle cx="130" cy="7" r="2.3"/><circle cx="260" cy="7" r="2.3"/></g><g class="umz-yb-sw" style="--i:0"><path d="M66 23.7V38.7" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gt-mur" x="52" y="37.7" width="28" height="42"/></g><g class="umz-yb-sw" style="--i:1"><path d="M195 23.7V54.7" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gt-uc" x="183" y="53.7" width="24" height="42"/></g><g class="umz-yb-sw" style="--i:2"><path d="M323 23.7V36.7" stroke="#b8935a" stroke-width=".8"/><use href="#umz-yb-gt-top" x="309" y="35.7" width="28" height="38"/></g></svg>';
    var CSS_G = '*{box-sizing:border-box}' +
      '.umz-yb-m,.umz-yb-t{display:block;width:100%;height:auto;max-width:none;margin:0;padding:0;border:0;overflow:visible}' +
      '.umz-yb-t{display:none}' +
      '@media (max-width:600px){.umz-yb-m{display:none}.umz-yb-t{display:block}}' +
      '.umz-yb-sw{transform-box:fill-box;transform-origin:50% 0;animation:umz-yb-salla 6.5s ease-in-out infinite alternate;animation-delay:calc(var(--i) * -1.7s)}' +
      '@keyframes umz-yb-salla{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}' +
      '@media (prefers-reduced-motion:reduce){.umz-yb-sw{animation:none}}';
    var STIL_G = 'display:block!important;position:relative!important;box-sizing:border-box!important;float:none!important;' +
      'width:100%!important;max-width:1120px!important;height:auto!important;min-height:0!important;max-height:none!important;' +
      'margin:0 auto 6px!important;padding:0 16px!important;border:0!important;background:transparent!important;' +
      'pointer-events:none!important;overflow:visible!important;opacity:1!important;visibility:visible!important;' +
      'transform:none!important;filter:none!important;z-index:auto!important;top:auto!important;left:auto!important;' +
      'clear:both!important;line-height:0!important;font-size:0!important;user-select:none!important;-webkit-user-select:none!important';

    var gHost = null, duzeltme = 0;
    function girlandaKur() {
      gHost = D.createElement('div');
      gHost.className = 'umz-yb-girlanda';
      gHost.setAttribute('aria-hidden', 'true');
      gHost.setAttribute('style', STIL_G);
      var kok = gHost.attachShadow({ mode: 'open' });
      kok.innerHTML = '<style>' + CSS_G + '</style>' + SVG_M + SVG_T;
    }
    /* Girlanda, Sana Özel kabının bulunduğu Tasarla bloğunun (html-context) İLK öğesidir.
       Mei ve toyoset kendi öğelerini #umz-sanaozel'in hemen önüne koyar, yani girlandanın altında kalırlar. */
    function yerlestir() {
      var a = D.getElementById('umz-sanaozel');
      if (!a || !a.parentNode) return false;
      var p = a.parentNode;
      if (p === D.body || p === D.documentElement) {
        if (gHost.parentNode !== p) p.insertBefore(gHost, a);
        return true;
      }
      if (p.firstChild !== gHost) p.insertBefore(gHost, p.firstChild);
      return true;
    }
    function koru(p) {
      try {
        if (!W.MutationObserver || p === D.body || p === D.documentElement) return;
        var mo = new W.MutationObserver(function () {
          try {
            if (gHost.parentNode === p && p.firstElementChild === gHost) return;
            if (++duzeltme > 20) { mo.disconnect(); return; }
            if (!D.getElementById('umz-sanaozel')) { mo.disconnect(); return; }
            yerlestir();
          } catch (e) { mo.disconnect(); }
        });
        mo.observe(p, { childList: true });
      } catch (e) { /* sessiz */ }
    }
    function girlanda() {
      girlandaKur();
      var n = 0;
      (function dene() {
        try {
          if (yerlestir()) { koru(gHost.parentNode); return; }
          if (++n <= 25) W.setTimeout(dene, 300);
        } catch (e) { /* sessiz */ }
      })();
    }

    /* ---------------- Kar ---------------- */
    var STIL_K = 'display:block!important;position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;' +
      'width:auto!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;' +
      'pointer-events:none!important;z-index:900!important;overflow:hidden!important;opacity:1!important;visibility:visible!important;' +
      'transform:none!important;filter:none!important;float:none!important';
    var CSS_K = 'canvas{display:block;width:100%;height:100%;margin:0;padding:0;border:0;pointer-events:none;' +
      '-webkit-mask-image:linear-gradient(transparent 0,#000 110px,#000 90%,transparent 100%);' +
      'mask-image:linear-gradient(transparent 0,#000 110px,#000 90%,transparent 100%)}';
    var kHost = null, cv = null, cx = null, SEKIL = null, sprite = {}, sdpr = 0;
    var Wd = 0, Hd = 0, taneler = [], son = 0, rafNo = 0, calisiyor = false, bozuk = false;

    function r(a, b) { return a + Math.random() * (b - a); }
    /* Üç derinlik: uzak (küçük, soluk, yavaş) · orta · yakın (büyük, net, hızlı). n = [masaüstü, telefon] */
    var KATMAN = [
      { boy: 7, a: 0.6, vy: [18, 27], gen: [6, 16], don: 0.25, n: [34, 15] },
      { boy: 12, a: 0.85, vy: [28, 40], gen: [10, 24], don: 0.35, n: [22, 10] },
      { boy: 20, a: 0.95, vy: [40, 56], gen: [16, 34], don: 0.45, n: [9, 4] }
    ];
    /* Tek kolun çizimi (boy 100 birim, yukarı); altı kez döndürülünce kar tanesi olur */
    var KOLLAR = [
      'M0 0V-100M0-38L-27-58M0-38L27-58M0-66L-19-82M0-66L19-82',
      'M0 0V-100M0-62L-26-84M0-62L26-84M0-30L26-15',
      'M0 0V-100M0-28L-22-44M0-28L22-44M0-51L-26-70M0-51L26-70M0-75L-15-87M0-75L15-87',
      'M0-22V-100M0-70L-20-70L-30-88M0-70L20-70L30-88M0-22L19.1-11'
    ];
    function cizSprite(tip, boy, dpr) {
      var kenar = Math.ceil(boy * 2 + 8), c = D.createElement('canvas');
      c.width = c.height = Math.ceil(kenar * dpr);
      var g = c.getContext('2d');
      g.scale(dpr, dpr); g.translate(kenar / 2, kenar / 2); g.lineCap = 'round'; g.lineJoin = 'round';
      var lw = Math.max(1, boy * 0.115), olcek = boy / 100;
      function tur(renk, kalin, isik) {
        g.save(); g.scale(olcek, olcek); g.strokeStyle = renk; g.lineWidth = kalin / olcek;
        g.shadowColor = 'rgba(132,176,230,.75)'; g.shadowBlur = isik * dpr;
        for (var k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.stroke(SEKIL[tip]); }
        g.restore();
      }
      tur('#5b8fd0', lw, boy * 0.35);                       // ana çizgi: beyaz zeminde seçilir, ışıltısı koyu zeminde
      if (boy >= 12) tur('#e4f0ff', lw * 0.28, 0);           // içteki buz parlaklığı
      return { c: c, kenar: kenar };
    }
    function spriteKur(dpr) {
      if (dpr === sdpr) return;
      sdpr = dpr;
      KATMAN.forEach(function (k, i) { sprite[i] = KOLLAR.map(function (_, tip) { return cizSprite(tip, k.boy, dpr); }); });
    }
    function yeni(t, ilk, sira, toplam) {
      var k = KATMAN[t.k];
      t.tip = Math.floor(Math.random() * KOLLAR.length); t.olcek = r(0.8, 1.15);
      t.x = ilk ? (sira + Math.random()) / toplam * Wd : r(0, Wd);      // ilk dağılım eşit aralıklı: kümelenmesin
      t.y = ilk ? r(-Hd * 0.1, Hd) : r(-60, -26);
      t.vy = r(k.vy[0], k.vy[1]) * (Wd < 600 ? 0.85 : 1);
      t.gen = r(k.gen[0], k.gen[1]); t.per = r(4, 9); t.faz = r(0, 6.283);
      t.don = r(-k.don, k.don); t.aci = r(0, 6.283);
      return t;
    }
    function boyut() {
      if (!cv) return;
      var dpr = Math.min(W.devicePixelRatio || 1, 2);
      var eskiW = Wd;
      Wd = kHost.clientWidth || W.innerWidth || 0; Hd = kHost.clientHeight || W.innerHeight || 0;
      cv.width = Math.max(1, Math.round(Wd * dpr)); cv.height = Math.max(1, Math.round(Hd * dpr));
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spriteKur(dpr);
      if (!taneler.length || (eskiW < 600) !== (Wd < 600)) {
        taneler = [];
        KATMAN.forEach(function (k, i) {
          var n = k.n[Wd < 600 ? 1 : 0];
          for (var j = 0; j < n; j++) taneler.push(yeni({ k: i }, true, j, n));
        });
      }
    }
    function ciz(z) {
      rafNo = 0;
      if (!calisiyor) return;
      try {
        var dt = Math.min((z - (son || z)) / 1000, 0.05); son = z;
        cx.clearRect(0, 0, Wd, Hd);
        for (var i = 0; i < taneler.length; i++) {
          var t = taneler[i];
          t.y += t.vy * dt; t.aci += t.don * dt;
          if (t.y > Hd + 30) { yeni(t, false); continue; }
          var x = t.x + Math.sin(z / 1000 * 6.283 / t.per + t.faz) * t.gen;
          var sp = sprite[t.k][t.tip], w = sp.kenar * t.olcek;
          cx.save(); cx.globalAlpha = KATMAN[t.k].a; cx.translate(x, t.y); cx.rotate(t.aci);
          cx.drawImage(sp.c, -w / 2, -w / 2, w, w);
          cx.restore();
        }
        rafNo = W.requestAnimationFrame(ciz);
      } catch (e) { bozuk = true; dur(); }
    }
    function basla() {
      if (bozuk || calisiyor || hareketsiz() || D.hidden) return;
      if (!kHost) {
        kHost = D.createElement('div');
        kHost.className = 'umz-yb-kar';
        kHost.setAttribute('aria-hidden', 'true');
        kHost.setAttribute('style', STIL_K);
        var kok = kHost.attachShadow({ mode: 'open' });
        kok.innerHTML = '<style>' + CSS_K + '</style><canvas></canvas>';
        cv = kok.querySelector('canvas');
        cx = cv.getContext('2d');
        if (!cx || typeof W.Path2D !== 'function') { kHost = null; cv = null; cx = null; bozuk = true; return; }
        SEKIL = KOLLAR.map(function (p) { return new W.Path2D(p); });
        D.body.appendChild(kHost);
      }
      kHost.style.setProperty('display', 'block', 'important');
      calisiyor = true; son = 0;
      boyut();
      rafNo = W.requestAnimationFrame(ciz);
    }
    function dur() {
      calisiyor = false;
      if (rafNo) { try { W.cancelAnimationFrame(rafNo); } catch (e) { /* sessiz */ } rafNo = 0; }
      if (kHost && (bozuk || hareketsiz())) kHost.style.setProperty('display', 'none', 'important');
    }
    function kar() {
      var bekleyen = 0;
      W.addEventListener('resize', function () {
        try {
          if (!calisiyor || bekleyen) return;
          bekleyen = W.requestAnimationFrame(function () { bekleyen = 0; try { boyut(); } catch (e) { bozuk = true; dur(); } });
        } catch (e) { /* sessiz */ }
      });
      D.addEventListener('visibilitychange', function () {
        try { if (D.hidden) dur(); else basla(); } catch (e) { /* sessiz */ }
      });
      if (hm) {
        var degisti = function () { try { if (hareketsiz()) dur(); else basla(); } catch (e) { /* sessiz */ } };
        try { if (hm.addEventListener) hm.addEventListener('change', degisti); else if (hm.addListener) hm.addListener(degisti); } catch (e) { /* sessiz */ }
      }
      basla();
    }

    var kuruldu = false;
    function kur() {
      if (kuruldu) return; kuruldu = true;
      try { girlanda(); } catch (e) { /* sessiz */ }
      try { kar(); } catch (e) { /* sessiz */ }
    }
    if (D.readyState === 'loading' || !D.body) D.addEventListener('DOMContentLoaded', function () { try { kur(); } catch (e) { /* sessiz */ } });
    else kur();
  } catch (e) { /* sessiz: süs hiçbir koşulda sayfayı bozmaz */ }
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
