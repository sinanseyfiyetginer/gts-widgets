/* Sana Ozel: gezilen urun ve sepet kaydi. Yalniz tarayicinin kendi localStorage'ina yazar; ag istegi yok.
   Surum 0.9.0 (18 Ara 2026; cubuk herkese acik. 0.8.1: 7 Ara 2026; iade varsa koruma hedefi 'h' alanindan okunur; seviye ayin 1'inde, geriye 6 takvim ayina gore): sepet sayfasinda siparis ozetine gomulu, kademeli Loyalty Club seviye cubugu (salt okuma; ag istegi yok; yalniz CUBUK.UYELER). */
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
       Kaynak: motorun (sanaozel.js) yazdigi kisa omurlu yerel kayit 'umz-sv' = {u: uye no, z: yazilma ani, t: gelecek guncellemeye sayilan donem toplami,
       e: seviye merdiveni, s: son guncellemede kazanilan seviye, g: gelecek guncelleme ani}
       + o anki sepet urun tutari (checkout_basket). Bu sayfada AG ISTEGI YOK. Kayit yok/bayat/baska uyeye ait/t bos ise cubuk HIC cikmaz.
       Sepet dugmelerine ve forma dokunmaz. Tek oge sayfaya GOMULUR (yuzmez, urunleri kapatmaz): masaustunde "Alisverisi Tamamla"
       dugmesinin hemen ustune, dugme yalniz alttaki mobil kutudaysa siparis ozeti alaninin basina. Yer bulunamazsa cubuk gosterilmez.
       Her hata sessizce cubugu kaldirir. */
    var CUBUK = {
      HERKESE: true,
      UYELER: [14930, 9429, 9586, 1],
      SAAT: 12,
      /* Bu donem alisverisi olmayan STANDART uyede (toplam 0) cubuk gosterilmez; ust seviyedeki uyeye koruma cubugu cikar. */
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
      if (typeof k.t !== 'number' || !isFinite(k.t) || k.t < 0) return null;
      /* g yoksa eski bicim; gectiyse donem degisti. */
      if (typeof k.g !== 'number' || !(k.g > simdi) || typeof k.s !== 'string') return null;
      if (!Array.isArray(k.e) || k.e.length < 2 || k.e.length > 8) return null;
      var e = [];
      for (var i = 0; i < k.e.length; i++) {
        var x = k.e[i];
        if (!Array.isArray(x) || typeof x[0] !== 'string' || !/^[A-Za-z\u00c7\u011e\u0130\u00d6\u015e\u00dc ]{2,20}$/.test(x[0]) || typeof x[1] !== 'number' || !isFinite(x[1]) || x[1] < 0) return null;
        e.push([x[0], x[1]]);
      }
      e.sort(function (p, q) { return p[1] - q[1]; });
      var si = e.map(function (p) { return p[0]; }).indexOf(k.s);
      if (si < 0 || (k.t === 0 && si === 0 && !CUBUK.SIFIRDA)) return null;
      var h = si > 0 && typeof k.h === 'number' && k.h > 0 && k.h < e[si][1] ? k.h : null;
      return { t: k.t, e: e, si: si, g: k.g, h: h };
    }
    /* Saf hesap. t = gelecek guncellemeye sayilan donem toplami, si = mevcut seviyenin sirasi.
       Mevcut seviye bu donemde henuz korunmuyorsa hedef = o seviye ("korumak icin"); degilse mevcut/kazanilan seviyenin bir ustu.
       Sepetle esik asiliyorsa "ulasiyorsun"; degilse kalan = yukari yuvarlanmis fark. */
    var CB_AY = ['Ocak', '\u015eubat', 'Mart', 'Nisan', 'May\u0131s', 'Haziran', 'Temmuz', 'A\u011fustos', 'Eyl\u00fcl', 'Ekim', 'Kas\u0131m', 'Aral\u0131k'];
    function cbHesap(k, sepet) {
      if (!k || !isFinite(sepet) || !(sepet > 0)) return null;
      /* Hedefler: donem toplaminin henuz ulasmadigi, mevcut seviye ve ustu esikler (sepet birden cok esigi gecebilir). */
      var top = k.t + sepet, hedefler = k.e.map(function (x, i) { return i === k.si && k.h != null ? [x[0], k.h] : x; })
        .filter(function (x, i) { return i >= k.si && x[1] > k.t; });
      if (!hedefler.length) return null;
      var oran = function (v, alt, tav) { return Math.max(0, Math.min(100, (v - alt) / (tav - alt) * 100)); };
      var parca = [];
      for (var i = 1; i < k.e.length; i++) {
        var alt = k.e[i - 1][1], tav = k.e[i][1];
        if (!(tav > alt)) continue;
        parca.push({ ad: k.e[i][0], taban: oran(k.t, alt, tav), dolu: oran(top, alt, tav), etkin: top >= alt && top < tav });
      }
      var gun = new Date(k.g), tarih = gun.getDate() + ' ' + CB_AY[gun.getMonth()];
      var gecen = hedefler.filter(function (x) { return top >= x[1]; });
      var h = gecen.length ? gecen[gecen.length - 1] : hedefler[0];
      var koru = k.si > 0 && h[0] === k.e[k.si][0];
      var r = { ulasti: !!gecen.length, ad: h[0], seviye: k.e[k.si][0], parca: parca, taban: Math.min(100, k.t / h[1] * 100), dolu: Math.min(100, top / h[1] * 100) };
      if (r.ulasti) {
        r.dolu = 100;
        r.metin = koru ? 'Bu sipari\u015fle ' + h[0] + ' seviyeni koruyorsun' : 'Bu sipari\u015fle ' + h[0] + ' e\u015fi\u011fine ula\u015f\u0131yorsun';
        r.not = 'Seviye g\u00fcncelleme g\u00fcn\u00fc: ' + tarih + ' (tahmini).';
      } else {
        r.kalan = Math.ceil(h[1] - top);
        r.metin = h[0] + (koru ? ' seviyeni korumak i\u00e7in ' : ' i\u00e7in ') + cbTl(r.kalan) + "'lik \u00fcr\u00fcn daha ekle";
        r.not = 'Loyalty Club \u00b7 ' + tarih + ' g\u00fcncellemesine say\u0131l\u0131r, tahmini.';
      }
      return r;
    }
    var cbKap = null, cbIz = '', cbBitti = false, cbOkunamadi = 0, cbVeri = null;
    function cbSil(o) { try { if (o && o.parentNode) o.parentNode.removeChild(o); } catch (e) { /* sessiz */ } }
    function cbKaldir() { cbBitti = true; cbSil(cbKap); cbKap = null; }
    var CB_STIL = '.umz-cb{box-sizing:border-box;display:none;position:relative;width:100%;margin:0 0 12px;padding:12px 14px 10px;background:#cf0124;color:#fff;border-radius:14px;font-family:Inter,Helvetica,Arial,sans-serif;text-align:left}' +
      '.umz-cb *{box-sizing:border-box}.umz-cb.umz-cb-d{display:block}' +
      '.umz-cb-i{display:block}.umz-cb-m{display:block;font-size:15px;line-height:20px;font-weight:700}' +
      '.umz-cb-m:before,.umz-cb-n:before,.umz-cb-l:before,.umz-cb-rk:before,.umz-cb-rv:before{content:attr(data-t)}' +
      '.umz-cb-g{display:flex;align-items:center;gap:12px;margin-top:9px}.umz-cb-c{display:flex;gap:6px;flex:1;min-width:0}.umz-cb-k{display:block;flex:1;min-width:0}' +
      '.umz-cb-y{display:block;position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.32)}' +
      '.umz-cb-y i{display:block;position:absolute;left:0;top:0;bottom:0;border-radius:4px}.umz-cb-s{background:rgba(255,255,255,.68)}.umz-cb-t{background:#fff}' +
      '.umz-cb-a .umz-cb-s:after{content:"";position:absolute;right:-6px;top:-3px;width:14px;height:14px;border-radius:7px;background:#fff;box-shadow:0 0 0 2px #cf0124}' +
      '.umz-cb-l{display:block;margin-top:5px;font-size:10px;line-height:12px;font-weight:600;letter-spacing:.03em;opacity:.92;white-space:nowrap;overflow:hidden}' +
      '.umz-cb-r{display:block;flex:none;min-width:82px;padding:5px 10px;border-radius:14px;background:#fff;color:#cf0124;text-align:center}' +
      '.umz-cb-rk{display:block;font-size:10px;line-height:12px;color:#070707}.umz-cb-rv{display:block;font-size:13px;line-height:16px;font-weight:800;white-space:nowrap}' +
      '.umz-cb-n{display:block;margin-top:5px;font-size:11px;line-height:14px;opacity:.85}' +
      '@media(max-width:767px){.umz-cb{padding:10px 12px 8px}.umz-cb-m{font-size:13.5px;line-height:18px}.umz-cb-g{margin-top:7px;gap:8px}.umz-cb-r{min-width:70px;padding:4px 8px}.umz-cb-n{font-size:10px;margin-top:3px}}';
    function cbOge(etiket, sinif) { var o = window.document.createElement(etiket); o.className = sinif; return o; }
    /* Yalniz SEPET adimi. CANLIDA DOGRULANDI (7 Ara 2026, site kodu): odeme/onay/kampanya adimlari ayni yolda sayfa yenilenmeden
       "?step=payment|complete|campaign" ile acilir; adreste step varken cubuk gizlenir (sepete donulunce geri gelir). */
    function cbSepetAdimi() {
      try { return CUBUK.YOL.test(window.location.pathname) && !/[?&]step=/.test(String(window.location.search || '')); } catch (e) { return false; }
    }
    /* Cubugun yeri. Doner: {ust, once} | null. Sitenin ogeleri yalniz okunur. */
    function cbHedef() {
      var doc = window.document, l = doc.querySelectorAll('button.btn-success');
      for (var i = 0; i < l.length; i++) {
        var b = l[i];
        if (!/Tamamla/.test(b.textContent) || b.offsetParent === null || (b.closest && b.closest('.mobile-order-summary'))) continue;
        var sar = b.parentNode;
        if (sar && sar.parentNode) return { ust: sar.parentNode, once: sar };
      }
      var kutu = doc.querySelector('.order-summary .basket-inner');
      return kutu ? { ust: kutu, once: kutu.firstChild } : null;
    }
    /* Sepet adimindaysa cubugu yerine koyar (site yeniden cizip silerse geri koyar); degilse sayfadan cikarir. */
    function cbYerlestir() {
      if (!cbKap) return false;
      var h = cbSepetAdimi() ? cbHedef() : null;
      if (!h) { cbSil(cbKap); return false; }
      var yerinde = cbKap.parentNode === h.ust && (!h.once || h.once === cbKap || cbKap.nextSibling === h.once);
      if (!yerinde) h.ust.insertBefore(cbKap, h.once);
      return true;
    }
    /* Kosullar (uye, yol, gecerli kayit, ustte hedef var) saglaniyorsa gizli cubuk hazirlanir; sepet okununca gorunur. */
    function cbKur() {
      try {
        if (cbBitti || cbKap) return;
        var doc = window.document, no = +g.member.memberId;
        if (!(CUBUK.HERKESE === true || CUBUK.UYELER.indexOf(no) >= 0)) { cbBitti = true; return; }
        if (!CUBUK.YOL.test(window.location.pathname)) { cbBitti = true; return; }
        cbVeri = cbKayit(Date.now());
        if (!cbVeri || !cbHesap(cbVeri, 1)) { cbBitti = true; return; }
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
        k.appendChild(ic);
        cbKap = k;
      } catch (e) { cbKaldir(); }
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
    /* Sepet her okundugunda cagrilir; yalniz deger degistiyse icerik yeniden yazilir. */
    function cbGuncelle(bosDogrulandi) {
      try {
        if (cbBitti) return;
        if (!cbKap) cbKur();
        if (!cbKap) return;
        var s = cbSepetTutar(window.checkout_basket);
        if (bosDogrulandi) { cbKaldir(); return; }
        if (!cbSepetAdimi()) { cbSil(cbKap); return; }
        cbYerlestir();
        /* Sepet ~10 sn (5 okuma) boyunca okunamazsa cubuk kaldirilir. */
        if (!isFinite(s) || !(s > 0)) { if (++cbOkunamadi >= 5) cbKaldir(); return; }
        cbOkunamadi = 0;
        var r = cbHesap(cbVeri, s);
        if (!r) { cbKaldir(); return; }
        var iz = r.metin + '|' + r.taban.toFixed(2) + '|' + r.dolu.toFixed(2);
        if (iz !== cbIz) {
          cbIz = iz;
          cbKap.querySelector('.umz-cb-m').setAttribute('data-t', r.metin);
          cbKap.querySelector('.umz-cb-n').setAttribute('data-t', r.not);
          cbKap.querySelector('.umz-cb-rk').setAttribute('data-t', 'Seviyen');
          cbKap.querySelector('.umz-cb-rv').setAttribute('data-t', r.seviye);
          cbKap.querySelector('.umz-cb-i').setAttribute('aria-label', r.metin);
          cbParcaCiz(r.parca);
          cbKap.className = 'umz-cb umz-cb-d' + (r.ulasti ? ' umz-cb-u' : '');
        }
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
      /* Adim degisimi (sepet -> odeme) ve ozetin gec cizilmesi hizli yakalanir. */
      var zk = window.setInterval(function () { try { if (cbBitti) window.clearInterval(zk); else cbYerlestir(); } catch (e) { cbKaldir(); } }, 300);
    }
  } catch (e) { /* sessizce cik */ }
})();
