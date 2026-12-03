/* Sana Ozel: gezilen urun kaydi. Yalniz tarayicinin kendi localStorage'ina yazar; ag istegi yok. */
(function () {
  'use strict';
  try {
    var UYELER = [14930, 9429, 9586, 1], ANAHTAR = 'umz-bakilan', TAVAN = 30;
    var g = window.globalModel, m = window.productDetailModel;
    if (!g || g.isAuthenticated !== true || !g.member || !m) return;
    if (UYELER.indexOf(+g.member.memberId) < 0) return;
    var id = +m.productId;
    if (!(id > 0)) return;
    var l = [];
    try { l = JSON.parse(window.localStorage.getItem(ANAHTAR) || '[]'); } catch (e) { l = []; }
    if (!Array.isArray(l)) l = [];
    l = l.filter(function (k) { return k && +k[0] !== id; });
    l.unshift([id, Date.now()]);
    window.localStorage.setItem(ANAHTAR, JSON.stringify(l.slice(0, TAVAN)));
  } catch (e) { /* sessizce cik */ }
})();
