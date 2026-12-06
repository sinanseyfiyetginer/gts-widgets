/* Sana Ozel: gezilen urun ve sepet kaydi. Yalniz tarayicinin kendi localStorage'ina yazar; ag istegi yok.
   Surum adayi 0.6.0 (6 Ara 2026): sepet sayfasinda Loyalty Club seviye cubugu (salt okuma; ag istegi yok; yalniz CUBUK.UYELER). */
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
       Sepet dugmelerine, forma, Vue agacina dokunmaz: tek oge, govdenin ilk cocugu, sabit yukseklik (yer ayrilir). Her hata sessizce cubugu kaldirir. */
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
      if (gecen.length) {
        var h = gecen[gecen.length - 1];
        return { ulasti: true, ad: h[0], metin: 'Bu sipari\u015fle ' + h[0] + ' e\u015fi\u011fine ula\u015f\u0131yorsun', taban: Math.min(100, k.t / h[1] * 100), dolu: 100 };
      }
      var hd = ust[0], kalan = Math.ceil(hd[1] - top);
      return { ulasti: false, ad: hd[0], kalan: kalan, metin: hd[0] + ' i\u00e7in ' + cbTl(kalan) + "'lik \u00fcr\u00fcn daha ekle", taban: k.t / hd[1] * 100, dolu: Math.min(100, top / hd[1] * 100) };
    }
    var cbKap = null, cbIz = '', cbBitti = false, cbOkunamadi = 0, cbVeri = null;
    function cbKaldir() { cbBitti = true; try { if (cbKap && cbKap.parentNode) cbKap.parentNode.removeChild(cbKap); } catch (e) { /* sessiz */ } cbKap = null; }
    /* Yer ayirma: kosullar (uye, yol, gecerli kayit, ustte hedef var) saglaniyorsa bos cubuk HEMEN konur; icerik sepet okununca dolar. */
    function cbKur() {
      try {
        if (cbBitti || cbKap) return;
        var doc = window.document, no = +g.member.memberId;
        if (!(CUBUK.HERKESE === true || CUBUK.UYELER.indexOf(no) >= 0)) { cbBitti = true; return; }
        if (!CUBUK.YOL.test(window.location.pathname)) { cbBitti = true; return; }
        cbVeri = cbKayit(Date.now());
        if (!cbVeri || !cbVeri.e.some(function (x) { return x[1] > cbVeri.t; })) { cbBitti = true; return; }
        if (!doc.body) return;
        if (!doc.getElementById('umz-cb-stil')) {
          var st = doc.createElement('style'); st.id = 'umz-cb-stil';
          st.textContent = '.umz-cb{box-sizing:border-box;height:88px;overflow:hidden;margin:0;padding:12px 16px;background:#fff;border-bottom:1px solid #eaeaea;font-family:Inter,Helvetica,Arial,sans-serif;color:#070707;position:relative;z-index:0}' +
            '.umz-cb *{box-sizing:border-box}.umz-cb-i{max-width:1120px;margin:0 auto;visibility:hidden}.umz-cb-d .umz-cb-i{visibility:visible}' +
            '.umz-cb-m{display:block;font-size:15px;line-height:22px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.umz-cb-m:before,.umz-cb-n:before{content:attr(data-t)}' +
            '.umz-cb-c{display:block;position:relative;height:8px;margin:7px 0;border-radius:4px;background:#eaeaea;border-radius:3px;overflow:hidden}.umz-cb-c i{position:absolute;left:0;top:0;bottom:0}.umz-cb-s{background:#cf0124}.umz-cb-t{background:#070707}' +
            '.umz-cb-n{display:block;font-size:12px;line-height:18px;color:#6b6b6b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            '@media(max-width:480px){.umz-cb{padding:12px 12px}.umz-cb-m{font-size:14px}}';
          doc.head.appendChild(st);
        }
        var k = doc.createElement('div'); k.id = 'umz-cubuk'; k.className = 'umz-cb'; k.setAttribute('data-clarity-mask', 'true');
        var ic = doc.createElement('div'); ic.className = 'umz-cb-i'; ic.setAttribute('role', 'status');
        var m = doc.createElement('span'); m.className = 'umz-cb-m';
        var c = doc.createElement('span'); c.className = 'umz-cb-c'; c.setAttribute('aria-hidden', 'true');
        var i1 = doc.createElement('i'); i1.className = 'umz-cb-s';
        var i2 = doc.createElement('i'); i2.className = 'umz-cb-t';
        var n = doc.createElement('span'); n.className = 'umz-cb-n';
        c.appendChild(i1); c.appendChild(i2); ic.appendChild(m); ic.appendChild(c); ic.appendChild(n); k.appendChild(ic);
        doc.body.insertBefore(k, doc.body.firstChild);
        cbKap = k;
      } catch (e) { cbKaldir(); }
    }
    /* Sepet her okundugunda cagrilir; yalniz deger degistiyse DOM'a yazar. */
    function cbGuncelle(bosDogrulandi) {
      try {
        if (cbBitti) return;
        if (!cbKap) cbKur();
        if (!cbKap) return;
        var s = cbSepetTutar(window.checkout_basket);
        if (bosDogrulandi) { cbKaldir(); return; }
        /* Sepet ~10 sn (5 okuma) boyunca okunamazsa cubuk kaldirilir. */
        if (!isFinite(s) || !(s > 0)) { if (++cbOkunamadi >= 5) cbKaldir(); return; }
        cbOkunamadi = 0;
        var r = cbHesap(cbVeri, s);
        if (!r) { cbKaldir(); return; }
        var iz = r.metin + '|' + r.taban.toFixed(2) + '|' + r.dolu.toFixed(2);
        if (iz === cbIz) return;
        cbIz = iz;
        var m = cbKap.querySelector('.umz-cb-m'), n = cbKap.querySelector('.umz-cb-n'), i1 = cbKap.querySelector('.umz-cb-s'), i2 = cbKap.querySelector('.umz-cb-t'), ic = cbKap.querySelector('.umz-cb-i');
        m.setAttribute('data-t', r.metin);
        n.setAttribute('data-t', r.ulasti ? 'Tahmini; seviyeyi Unmei ayr\u0131ca tan\u0131mlar.' : 'Loyalty Club \u00b7 son 6 ay + bu sepet, tahmini.');
        ic.setAttribute('aria-label', r.metin);
        i1.style.width = Math.max(r.dolu, 2).toFixed(2) + '%';
        i2.style.width = Math.min(r.taban, r.dolu).toFixed(2) + '%';
        cbKap.className = 'umz-cb umz-cb-d' + (r.ulasti ? ' umz-cb-u' : '');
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
      var zm = window.setInterval(function () { n++; try { sepet(); } catch (e) { /* sessiz */ } cbTur(); if (n >= 300) window.clearInterval(zm); }, 2000);
    }
  } catch (e) { /* sessizce cik */ }
})();
