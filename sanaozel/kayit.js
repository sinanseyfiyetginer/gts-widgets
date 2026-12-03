/* Sana Ozel: gezilen urun ve sepet kaydi. Yalniz tarayicinin kendi localStorage'ina yazar; ag istegi yok. */
(function () {
  'use strict';
  try {
    var UYELER = [14930, 9429, 9586, 1], TAVAN = 60, GUN = 86400000, ESKI = 365 * GUN;
    var g = window.globalModel, ls = window.localStorage;
    var ANAHTAR = ['umz-bakilan', 'umz-sepet', 'umz-silinen', 'umz-uye'];
    if (!g || g.isAuthenticated !== true || !g.member || !ls) return;
    if (UYELER.indexOf(+g.member.memberId) < 0) return;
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
      sepet();
      var zm = window.setInterval(function () { n++; try { sepet(); } catch (e) { /* sessiz */ } if (n >= 300) window.clearInterval(zm); }, 2000);
    }
  } catch (e) { /* sessizce cik */ }
})();
