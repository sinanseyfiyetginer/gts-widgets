/* Sana Ozel: gezilen urun ve sepet kaydi. Yalniz tarayicinin kendi localStorage'ina yazar; ag istegi yok.
   Surum 0.7.0 (7 Ara 2026): sepet sayfasinda altta sabit, kademeli Loyalty Club seviye cubugu (salt okuma; ag istegi yok; yalniz CUBUK.UYELER). */
(function () {
  'use strict';
  try {
    var TAVAN = 60, GUN = 86400000, ESKI = 365 * GUN;
    var g = window.globalModel, ls = window.localStorage;
    var ANAHTAR = ['umz-bakilan', 'umz-sepet', 'umz-silinen', 'umz-uye', 'umz-sv'];
    if (!g || g.isAuthenticated !== true || !g.member || !ls) return;
    if (!(+g.member.memberId > 0)) return;
    /* Kayit baska uyeye aitse sifirla; sonra bu uyeye bagla. */
    if (ls.getItem('umz-uye') !== null && ls.getItem('umz-uye') !== String(+g.member.memberId)) ANAHTAR.forEach(function (a) { ls.removeItem(a); });
    ls.setItem('umz-uye', String(+g.member.memberId));
    function oku(a) { try { var l = JSON.parse(ls.getItem(a) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
    function yaz(a, l) { var y = JSON.stringify(l.slice(0, TAVAN)); if (ls.getItem(a) !== y) ls.setItem(a, y); }
    function taze(l) { var s = Date.now() - ESKI; return l.filter(function (k) { return k && +k[0] > 0 && +k[1] > s; }); }
    /* Urun sayfasi: gezilen urun. */
    var m = window.productDetailModel;
    if (m && +m.productId > 0) {
      var id = +m.productId;
      yaz('umz-bakilan', [[id, Date.now()]].concat(taze(oku('umz-bakilan')).filter(function (k) { return +k[0] !== id; })));
      /* Ana "Sepete Ekle" dugmesi: sepet sayaci tiklamadan sonra artarsa urun sepete eklenmis sayilir (sepet sayfasina gidilmese de). */
      var say = function () { var e = window.document.querySelector('.sepetUrunSayisi'); return e ? parseInt(e.textContent, 10) || 0 : -1; };
      window.document.addEventListener('click', function (ev) {
        try {
          var t = ev.target && ev.target.closest ? ev.target.closest('#divSatinAl .Addtobasket') : null;
          if (!t) return;
          var once = say(), n = 0;
          var zm = window.setInterval(function () {
            n++;
            if (once >= 0 && say() > once) {
              window.clearInterval(zm);
              var l = taze(oku('umz-sepet'));
              if (!l.some(function (k) { return +k[0] === id; })) l.unshift([id, Date.now()]);
              yaz('umz-sepet', l);
              yaz('umz-silinen', taze(oku('umz-silinen')).filter(function (k) { return +k[0] !== id; }));
            } else if (n >= 12) window.clearInterval(zm);
          }, 500);
        } catch (e) { /* sessiz */ }
      }, true);
    }
    /* ===== v0.6.0 SEPET SEVIYE CUBUGU (salt okuma) =====
       Kaynak: motorun (sanaozel.js) yazdigi kisa omurlu yerel kayit 'umz-sv' = {u: uye no, z: yazilma ani, t: son 6 ay sayilabilir toplam, e: seviye merdiveni}
       + o anki sepet urun tutari (checkout_basket). Bu sayfada AG ISTEGI YOK. Kayit yok/bayat/baska uyeye ait/t bos ise cubuk HIC cikmaz.
       Sepet dugmelerine, forma, Vue agacina dokunmaz: altta sabit tek kutu + govde sonunda bosluk ogesi (en alttaki icerik kapanmasin).
       Sitenin mobil odeme kutusu ve kargo seridi yalniz OLCULUR (okuma); cubuk onlarin ustunde ve onlardan DUSUK katmanda durur. Her hata sessizce cubugu kaldirir. */
    var CUBUK = {
      HERKESE: false,
      UYELER: [14930, 9429, 9586, 1],
      SAAT: 12,
      /* Son 6 ayda sayilabilir alisverisi olmayan uyede (toplam 0) cubuk gosterilmez. */
      SIFIRDA: false,
      YOL: /(^|\/)(checkout|sepetim)\/?$/,
      /* CANLIDA DOGRULANDI (6 Ara 2026, /checkout, uye 14930): satir alani totalPriceWithVat = KDV DAHIL satir toplami (totalPrice KDV HARIC);
         unitPriceWithVat x quantity yedek. Sepet duzeyinde urun toplami alani yok (orderTotalPrice kargo/indirim icerebilir, kullanilmaz). */
      ALAN_TOPLAM: [],
      ALAN_SATIR: ['totalPriceWithVat'],
      ALAN_BIRIM: ['unitPriceWithVat', 'salePriceWithVat'],
      ALAN_ADET: ['quantity']
    };
    function cbSayi(x) {
      if (typeof x === 'number') return isFinite(x) ? x : NaN;
      if (typeof x !== 'string' || !/^\s*[\d.,]+\s*(TL|\u20ba)?\s*$/.test(x)) return NaN;
      var t = x.replace(/[^\d.,]/g, '');
      /* "1.234,56" (TR) ya da "1234.56" */
      if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
      var n = parseFloat(t);
      return isFinite(n) ? n : NaN;
    }
    function cbIlk(o, adlar) {
      for (var i = 0; i < adlar.length; i++) { var v = cbSayi(o[adlar[i]]); if (isFinite(v) && v >= 0) return v; }
      return NaN;
    }
    /* Sepet urun tutari: okunamazsa NaN (cubuk gizlenir); bos sepet 0. */
    function cbSepetTutar(b) {
      if (!b || typeof b !== 'object' || !Array.isArray(b.products)) return NaN;
      if (!b.products.length) return 0;
      var t = cbIlk(b, CUBUK.ALAN_TOPLAM);
      if (isFinite(t) && t > 0) return t;
      var top = 0;
      for (var i = 0; i < b.products.length; i++) {
        var p = b.products[i];
        if (!p || typeof p !== 'object') return NaN;
        var s = cbIlk(p, CUBUK.ALAN_SATIR);
        if (!isFinite(s)) { var f = cbIlk(p, CUBUK.ALAN_BIRIM), a = cbIlk(p, CUBUK.ALAN_ADET); s = isFinite(f) && isFinite(a) && a > 0 ? f * a : NaN; }
        if (!isFinite(s)) return NaN;
        top += s;
      }
      return top > 0 ? top : NaN;
    }
    function cbTl(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL'; }
    /* Yerel kayit gecerli mi: bu uye, SAAT icinde, toplam sonlu, merdiven duzgun. Doner: {t, e} | null */
    function cbKayit(simdi) {
      var k = null;
      try { k = JSON.parse(ls.getItem('umz-sv') || 'null'); } catch (e) { k = null; }
      if (!k || typeof k !== 'object' || +k.u !== +g.member.memberId) return null;
      if (!(+k.z > 0) || +k.z > simdi || simdi - (+k.z) >= CUBUK.SAAT * 3600000) return null;
      if (typeof k.t !== 'number' || !isFinite(k.t) || k.t < 0 || (k.t === 0 && !CUBUK.SIFIRDA)) return null;
      if (!Array.isArray(k.e) || k.e.length < 2 || k.e.length > 8) return null;
      var e = [];
      for (var i = 0; i < k.e.length; i++) {
        var x = k.e[i];
        if (!Array.isArray(x) || typeof x[0] !== 'string' || !/^[A-Za-z\u00c7\u011e\u0130\u00d6\u015e\u00dc ]{2,20}$/.test(x[0]) || typeof x[1] !== 'number' || !isFinite(x[1]) || x[1] < 0) return null;
        e.push([x[0], x[1]]);
      }
      e.sort(function (p, q) { return p[1] - q[1]; });
      return { t: k.t, e: e };
    }
    /* Saf hesap. taban = son 6 ay toplami, sepet = sepet urun tutari. Hedef = tabanin USTUNDEKI ilk esik (taban zaten en ustteyse null).
       Sepetle esik asiliyorsa "esigine ulasiyorsun" (asilan en ust esik); degilse kalan = yukari yuvarlanmis fark. */
    function cbHesap(k, sepet) {
      if (!k || !isFinite(sepet) || !(sepet > 0)) return null;
      var ust = k.e.filter(function (x) { return x[1] > k.t; });
      if (!ust.length) return null;
      var top = k.t + sepet, gecen = ust.filter(function (x) { return top >= x[1]; });
      var seviye = k.e.filter(function (x) { return x[1] <= k.t; }).pop();
      var oran = function (v, alt, tav) { return Math.max(0, Math.min(100, (v - alt) / (tav - alt) * 100)); };
      var parca = [];
      for (var i = 1; i < k.e.length; i++) {
        var alt = k.e[i - 1][1], tav = k.e[i][1];
        if (!(tav > alt)) continue;
        parca.push({ ad: k.e[i][0], taban: oran(k.t, alt, tav), dolu: oran(top, alt, tav), etkin: top >= alt && top < tav });
      }
      var ortak = { seviye: seviye ? seviye[0] : '', parca: parca };
      if (gecen.length) {
        var h = gecen[gecen.length - 1];
        return { ulasti: true, ad: h[0], metin: 'Bu sipari\u015fle ' + h[0] + ' e\u015fi\u011fine ula\u015f\u0131yorsun', taban: Math.min(100, k.t / h[1] * 100), dolu: 100, seviye: ortak.seviye, parca: ortak.parca };
      }
      var hd = ust[0], kalan = Math.ceil(hd[1] - top);
      return { ulasti: false, ad: hd[0], kalan: kalan, metin: hd[0] + ' i\u00e7in ' + cbTl(kalan) + "'lik \u00fcr\u00fcn daha ekle", taban: k.t / hd[1] * 100, dolu: Math.min(100, top / hd[1] * 100), seviye: ortak.seviye, parca: ortak.parca };
    }
    var cbKap = null, cbBosluk = null, cbIz = '', cbBitti = false, cbOkunamadi = 0, cbVeri = null;
    function cbSil(o) { try { if (o && o.parentNode) o.parentNode.removeChild(o); } catch (e) { /* sessiz */ } }
    function cbKaldir() { cbBitti = true; cbSil(cbKap); cbSil(cbBosluk); cbKap = null; cbBosluk = null; }
    var CB_STIL = '.umz-cb{box-sizing:border-box;display:none;position:fixed;z-index:840;bottom:16px;left:max(16px,calc(50% - 560px));width:560px;max-width:calc(100% - 32px);margin:0;padding:12px 16px 10px;background:#cf0124;color:#fff;border-radius:18px;box-shadow:0 6px 24px rgba(0,0,0,.22);font-family:Inter,Helvetica,Arial,sans-serif;text-align:left}' +
      '.umz-cb *{box-sizing:border-box}.umz-cb.umz-cb-d{display:block}' +
      '.umz-cb-i{display:block}.umz-cb-m{display:block;padding-right:28px;font-size:15px;line-height:20px;font-weight:700}' +
      '.umz-cb-m:before,.umz-cb-n:before,.umz-cb-l:before,.umz-cb-rk:before,.umz-cb-rv:before{content:attr(data-t)}' +
      '.umz-cb-g{display:flex;align-items:center;gap:12px;margin-top:9px}.umz-cb-c{display:flex;gap:6px;flex:1;min-width:0}.umz-cb-k{display:block;flex:1;min-width:0}' +
      '.umz-cb-y{display:block;position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.32)}' +
      '.umz-cb-y i{display:block;position:absolute;left:0;top:0;bottom:0;border-radius:4px}.umz-cb-s{background:rgba(255,255,255,.68)}.umz-cb-t{background:#fff}' +
      '.umz-cb-a .umz-cb-s:after{content:"";position:absolute;right:-6px;top:-3px;width:14px;height:14px;border-radius:7px;background:#fff;box-shadow:0 0 0 2px #cf0124}' +
      '.umz-cb-l{display:block;margin-top:5px;font-size:10px;line-height:12px;font-weight:600;letter-spacing:.03em;opacity:.92;white-space:nowrap;overflow:hidden}' +
      '.umz-cb-r{display:block;flex:none;min-width:82px;padding:5px 10px;border-radius:14px;background:#fff;color:#cf0124;text-align:center}' +
      '.umz-cb-rk{display:block;font-size:10px;line-height:12px;color:#070707}.umz-cb-rv{display:block;font-size:13px;line-height:16px;font-weight:800;white-space:nowrap}' +
      '.umz-cb-n{display:block;margin-top:5px;font-size:11px;line-height:14px;opacity:.85}' +
      '.umz-cb-x{position:absolute;right:4px;top:4px;width:32px;height:32px;margin:0;padding:0;border:0;background:none;color:#fff;font-size:20px;line-height:1;cursor:pointer}' +
      '@media(max-width:767px){.umz-cb{left:8px;right:8px;width:auto;max-width:none;padding:10px 12px 8px;border-radius:16px}.umz-cb-m{font-size:13.5px;line-height:18px}.umz-cb-g{margin-top:7px;gap:8px}.umz-cb-r{min-width:70px;padding:4px 8px}.umz-cb-n{font-size:10px;margin-top:3px}}';
    function cbOge(etiket, sinif) { var o = window.document.createElement(etiket); o.className = sinif; return o; }
    /* Yalniz SEPET adimi. CANLIDA DOGRULANDI (7 Ara 2026, site kodu): odeme/onay/kampanya adimlari ayni yolda sayfa yenilenmeden
       "?step=payment|complete|campaign" ile acilir; adreste step varken cubuk gizlenir (sepete donulunce geri gelir). */
    function cbSepetAdimi() {
      try { return CUBUK.YOL.test(window.location.pathname) && !/[?&]step=/.test(String(window.location.search || '')); } catch (e) { return false; }
    }
    function cbAdim() {
      var ac = cbSepetAdimi(), d = ac ? '' : 'none';
      if (cbKap && cbKap.style.display !== d) cbKap.style.display = d;
      if (cbBosluk && cbBosluk.style.display !== d) cbBosluk.style.display = d;
      return ac;
    }
    function cbKapali() { try { return window.sessionStorage.getItem('umz-cb-kapali') === '1'; } catch (e) { return false; } }
    /* Kosullar (uye, yol, gecerli kayit, ustte hedef var, bu oturumda kapatilmamis) saglaniyorsa gizli cubuk konur; sepet okununca gorunur. */
    function cbKur() {
      try {
        if (cbBitti || cbKap) return;
        var doc = window.document, no = +g.member.memberId;
        if (!(CUBUK.HERKESE === true || CUBUK.UYELER.indexOf(no) >= 0)) { cbBitti = true; return; }
        if (!CUBUK.YOL.test(window.location.pathname) || cbKapali()) { cbBitti = true; return; }
        cbVeri = cbKayit(Date.now());
        if (!cbVeri || !cbVeri.e.some(function (x) { return x[1] > cbVeri.t; })) { cbBitti = true; return; }
        /* Betik sayfa ayristirilirken calisirsa bekle (bosluk ogesi gercekten govde sonunda olsun). */
        if (!doc.body || doc.readyState === 'loading' || !cbSepetAdimi()) return;
        if (!doc.getElementById('umz-cb-stil')) {
          var st = doc.createElement('style'); st.id = 'umz-cb-stil';
          st.textContent = CB_STIL;
          doc.head.appendChild(st);
        }
        var k = cbOge('div', 'umz-cb'); k.id = 'umz-cubuk'; k.setAttribute('data-clarity-mask', 'true');
        var ic = cbOge('div', 'umz-cb-i'); ic.setAttribute('role', 'status');
        var gv = cbOge('span', 'umz-cb-g'), c = cbOge('span', 'umz-cb-c'), r = cbOge('span', 'umz-cb-r');
        c.setAttribute('aria-hidden', 'true');
        r.appendChild(cbOge('span', 'umz-cb-rk')); r.appendChild(cbOge('span', 'umz-cb-rv'));
        gv.appendChild(c); gv.appendChild(r);
        ic.appendChild(cbOge('span', 'umz-cb-m')); ic.appendChild(gv); ic.appendChild(cbOge('span', 'umz-cb-n'));
        var x = cbOge('button', 'umz-cb-x'); x.setAttribute('type', 'button'); x.setAttribute('aria-label', 'Kapat'); x.textContent = '×';
        if (x.addEventListener) x.addEventListener('click', function () {
          try { window.sessionStorage.setItem('umz-cb-kapali', '1'); } catch (e) { /* sessiz */ }
          cbKaldir();
        });
        k.appendChild(ic); k.appendChild(x);
        doc.body.appendChild(k);
        cbBosluk = cbOge('div', 'umz-cb-bosluk'); cbBosluk.setAttribute('aria-hidden', 'true');
        doc.body.appendChild(cbBosluk);
        cbKap = k;
      } catch (e) { cbKaldir(); }
    }
    /* Sitenin altta sabit duran ogelerini (mobil odeme kutusu, kargo seridi) yalniz olcer; cubugu onlarin ustune koyar. */
    function cbYer() {
      try {
        if (!cbKap) return;
        var doc = window.document, h = +window.innerHeight || 0, alt = 0;
        ['.mobile-order-summary', '.remaining-cargo'].forEach(function (sec) {
          var e = doc.querySelector(sec);
          if (!e || window.getComputedStyle(e).position !== 'fixed') return;
          var r = e.getBoundingClientRect();
          if (r.height > 0 && r.top < h && r.top > h / 3) alt = Math.max(alt, h - r.top);
        });
        /* Dar ekranda odeme kutusu bulunamazsa (sinif adi degisirse) yine de alt kenardan yukarida dur. */
        var b = (alt ? Math.round(alt) + 8 : (+window.innerWidth < 768 ? 100 : 16)) + 'px';
        if (cbKap.style.bottom !== b) cbKap.style.bottom = b;
        var y = ((+cbKap.offsetHeight || 0) + 24) + 'px';
        if (cbBosluk && cbBosluk.style.height !== y) cbBosluk.style.height = y;
      } catch (e) { /* olculemezse varsayilan konum */ }
    }
    function cbParcaCiz(parca) {
      var c = cbKap.querySelector('.umz-cb-c');
      while (c.firstChild) c.removeChild(c.firstChild);
      parca.forEach(function (p) {
        var k = cbOge('span', 'umz-cb-k' + (p.etkin ? ' umz-cb-a' : '')), y = cbOge('span', 'umz-cb-y'), s = cbOge('i', 'umz-cb-s'), t = cbOge('i', 'umz-cb-t'), l = cbOge('span', 'umz-cb-l');
        s.style.width = (p.etkin ? Math.max(p.dolu, 2) : p.dolu).toFixed(2) + '%';
        t.style.width = Math.min(p.taban, p.dolu).toFixed(2) + '%';
        l.setAttribute('data-t', p.ad);
        y.appendChild(s); y.appendChild(t); k.appendChild(y); k.appendChild(l); c.appendChild(k);
      });
    }
    /* Sepet her okundugunda cagrilir; yalniz deger degistiyse DOM'a yazar (konum her turda yeniden olculur). */
    function cbGuncelle(bosDogrulandi) {
      try {
        if (cbBitti) return;
        if (!cbKap) cbKur();
        if (!cbKap || !cbAdim()) return;
        var s = cbSepetTutar(window.checkout_basket);
        if (bosDogrulandi) { cbKaldir(); return; }
        /* Sepet ~10 sn (5 okuma) boyunca okunamazsa cubuk kaldirilir. */
        if (!isFinite(s) || !(s > 0)) { if (++cbOkunamadi >= 5) cbKaldir(); return; }
        cbOkunamadi = 0;
        var r = cbHesap(cbVeri, s);
        if (!r) { cbKaldir(); return; }
        var iz = r.metin + '|' + r.taban.toFixed(2) + '|' + r.dolu.toFixed(2);
        if (iz !== cbIz) {
          cbIz = iz;
          cbKap.querySelector('.umz-cb-m').setAttribute('data-t', r.metin);
          cbKap.querySelector('.umz-cb-n').setAttribute('data-t', r.ulasti ? 'Tahmini; seviyeyi Unmei ayrıca tanımlar.' : 'Loyalty Club · son 6 ay + bu sepet, tahmini.');
          cbKap.querySelector('.umz-cb-rk').setAttribute('data-t', 'Seviyen');
          cbKap.querySelector('.umz-cb-rv').setAttribute('data-t', r.seviye);
          cbKap.querySelector('.umz-cb-i').setAttribute('aria-label', r.metin);
          cbParcaCiz(r.parca);
          cbKap.className = 'umz-cb umz-cb-d' + (r.ulasti ? ' umz-cb-u' : '');
        }
        cbYer();
      } catch (e) { cbKaldir(); }
    }

    /* Sepet sayfasi: sepetteki urunler; onceki goruntude olup simdi olmayanlar "sepetinden cikardin". */
    var bosSay = 0;
    function sepet() {
      var b = window.checkout_basket, l = null;
      if (b && Array.isArray(b.products)) l = b.products;
      /* Bos sepet: nesne bos ({}) ve sayfa "Sepetin Bos" diyor (yukleme aninda bos nesne ile karismasin). */
      else if (b && typeof b === 'object' && !Object.keys(b).length && /Sepetin Bo[s\u015f]/i.test(window.document.body.innerText)) l = [];
      if (!l) { bosSay = 0; return; }
      /* Bos sepet en az 2 ardisik okumada (4 sn) dogrulanmadan 'cikardin' sayilmaz (yukleme ani). */
      if (!l.length && ++bosSay < 2) return;
      if (l.length) bosSay = 0;
      var simdi = [], t = Date.now();
      l.forEach(function (p) { var i = +(p && p.productId); if (i > 0 && simdi.indexOf(i) < 0) simdi.push(i); });
      var onceki = oku('umz-sepet').map(function (k) { return +k[0]; }), silinen = taze(oku('umz-silinen'));
      onceki.forEach(function (i) {
        if (simdi.indexOf(i) < 0 && !silinen.some(function (k) { return +k[0] === i; })) silinen.unshift([i, t]);
      });
      silinen = silinen.filter(function (k) { return simdi.indexOf(+k[0]) < 0; });
      var eski = taze(oku('umz-sepet')), kayit = simdi.map(function (i) {
        var o = eski.filter(function (k) { return +k[0] === i; })[0];
        return [i, o ? +o[1] : t];
      });
      yaz('umz-sepet', kayit); yaz('umz-silinen', silinen);
    }
    if (window.checkout_basket !== undefined || /(^|\/)(checkout|sepetim)\/?$/.test(window.location.pathname)) {
      var n = 0;
      /* v0.6.0: cubuk kendi try/catch'inde; kayit akisini (sepet()) etkilemez. Bos sepet = nesne bos + sayfa "Sepetin Bos" + 2 ardisik okuma. */
      var cbTur = function () {
        try {
          var b = window.checkout_basket;
          var bos = !!(b && typeof b === 'object' && ((Array.isArray(b.products) && !b.products.length) || (!Object.keys(b).length && /Sepetin Bo[s\u015f]/i.test(window.document.body.innerText))));
          cbBos = bos ? cbBos + 1 : 0;
          cbGuncelle(cbBos >= 2);
        } catch (e) { cbKaldir(); }
      };
      var cbBos = 0;
      cbKur();
      if (!cbKap && !cbBitti) window.document.addEventListener('DOMContentLoaded', function () { cbKur(); cbTur(); });
      sepet(); cbTur();
      var zm = window.setInterval(function () { n++; if (n <= 300) { try { sepet(); } catch (e) { /* sessiz */ } } cbTur(); if (n >= 300 && cbBitti) window.clearInterval(zm); }, 2000);
      /* Adim degisimi (sepet -> odeme) hizli yakalanir: yalniz adres okunur. */
      var zk = window.setInterval(function () { try { if (cbBitti) window.clearInterval(zk); else cbAdim(); } catch (e) { cbKaldir(); } }, 300);
    }
  } catch (e) { /* sessizce cik */ }
})();
