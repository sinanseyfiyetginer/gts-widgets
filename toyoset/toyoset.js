/* Unmei · Toyo Steel "kendi setini oluştur" deneme ekranı. Yalnız listedeki girişli üyeler görür. İndirim yalnız gösterimdir. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__TOYOSET) return; W.__TOYOSET = true;
  var UYELER = [14930, 9429, 9586, 1];
  var KADEME = { 2: 5, 3: 7, 4: 10, 5: 12, 6: 15 }; // geçici oranlar, Kader Hanım belirleyecek
  var g = W.globalModel || {};
  if (!(g.isAuthenticated === true && g.member && UYELER.indexOf(+g.member.memberId) >= 0)) return;
  var URUNLER = [], SECIM = [], kok, liste, bar, yuklendi = false;

  function el(t, c, m) { var e = D.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e; }
  function tl(n) { return '₺' + n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  var css = '#ts-ac{display:block;margin:16px auto;padding:14px 22px;background:#111;color:#fff;border:0;font-size:15px;cursor:pointer}'
    + '#ts{position:fixed;inset:0;z-index:2147483647;background:#fafafa;color:#111;overflow-y:auto;display:none;font-family:Inter,Arial,sans-serif}'
    + '#ts *{box-sizing:border-box}#ts .ic{max-width:1100px;margin:0 auto;padding:20px 16px 330px}'
    + '#ts h2{font-size:28px;margin:6px 0}#ts .alt{color:#666;margin:0 0 12px}'
    + '#ts .not{background:#fff6d6;border:1px solid #ecd480;padding:10px 12px;font-size:13px;margin-bottom:18px}'
    + '#ts .kapat{position:sticky;top:10px;float:right;background:#111;color:#fff;border:0;padding:8px 14px;cursor:pointer;z-index:2}'
    + '#ts .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}'
    + '#ts .urun{position:relative}#ts .urun img{width:100%;aspect-ratio:1;object-fit:contain;background:#efefef;display:block}'
    + '#ts .ekle{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;background:#111;color:#fff;border:0;font-size:22px;cursor:pointer}'
    + '#ts .ad{font-size:13px;margin:8px 0 2px;line-height:1.35}#ts .fy{font-weight:700;font-size:14px}'
    + '#ts .bar{position:fixed;left:0;right:0;bottom:0;background:#111;color:#fff;padding:12px 16px 14px}'
    + '#ts .bic{max-width:480px;margin:0 auto}#ts .slotlar{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}'
    + '#ts .slot{position:relative;aspect-ratio:1;background:#2a2a2a;display:flex;align-items:center;justify-content:center;font-size:12px;color:#bbb;max-height:92px;width:100%}'
    + '#ts .slot img{width:100%;height:100%;object-fit:contain;background:#fff}'
    + '#ts .slot button{position:absolute;top:2px;right:2px;width:22px;height:22px;border-radius:50%;border:0;background:#000;color:#fff;cursor:pointer;line-height:1}'
    + '#ts .mesaj{font-size:13px;margin:8px 0 6px}#ts .satir{display:flex;justify-content:space-between;font-size:13px;color:#ccc;padding:2px 0}'
    + '#ts .satir.top{color:#fff;font-size:18px;font-weight:700}'
    + '#ts .sepet{width:100%;margin-top:8px;padding:13px;background:#fff;color:#111;border:0;font-weight:600;cursor:pointer}'
    + '#ts .sepet:disabled{opacity:.45;cursor:default}'
    + '@media(max-width:760px){#ts .grid{grid-template-columns:repeat(2,1fr)}#ts h2{font-size:22px}#ts .slotlar{gap:5px}#ts .satir.top{padding-right:118px;font-size:16px}}';

  function hesap() {
    var ara = SECIM.reduce(function (t, k) { return t + k.fiyat; }, 0), oran = KADEME[SECIM.length] || 0;
    var ind = Math.round(ara * oran) / 100;
    return { ara: ara, oran: oran, ind: ind, top: ara - ind };
  }

  function barCiz(durum) {
    bar.textContent = '';
    var ic = el('div', 'bic'), s = el('div', 'slotlar');
    for (var i = 0; i < 6; i++) {
      var kutu = el('div', 'slot'), k = SECIM[i];
      if (k) {
        var im = el('img'); im.src = k.img; im.alt = k.ad; kutu.appendChild(im);
        var x = el('button', null, '×'); x.setAttribute('aria-label', 'Çıkar'); x.onclick = (function (n) { return function () { SECIM.splice(n, 1); barCiz(); }; })(i); kutu.appendChild(x);
      } else kutu.textContent = i === 0 ? '+' : '%' + KADEME[i + 1];
      s.appendChild(kutu);
    }
    ic.appendChild(s);
    var h = hesap(), n = SECIM.length, m;
    if (!n) m = 'Ürün ekledikçe indirim artar. 2 üründen başlar.';
    else if (n === 6) m = 'Setiniz tamam: %' + h.oran + ' indirim.';
    else m = n + '/6 seçildi' + (h.oran ? ' · %' + h.oran + ' indirim' : '') + ' · bir ürün daha ekleyin, %' + KADEME[n + 1] + ' olsun.';
    ic.appendChild(el('div', 'mesaj', m));
    function satir(a, b, c) { var r = el('div', 'satir' + (c ? ' top' : '')); r.appendChild(el('span', null, a)); r.appendChild(el('span', null, b)); ic.appendChild(r); }
    satir('Ara toplam', tl(h.ara));
    satir('Set indirimi (%' + h.oran + ') · geçici oran', '−' + tl(h.ind));
    satir('Toplam (kampanya açılınca)', tl(h.top), true);
    var b = el('button', 'sepet', durum || 'Seti sepete ekle'); b.disabled = !n || !!durum; b.onclick = sepete; ic.appendChild(b);
    bar.appendChild(ic);
  }

  function sepete() {
    var api = W.ticimaxApi && W.ticimaxApi.cart && W.ticimaxApi.cart.addToCartProducts;
    if (!api) { barCiz('Sepet bağlantısı yok, sayfayı yenileyin'); return; }
    var adet = {};
    SECIM.forEach(function (k) { adet[k.id] = adet[k.id] || { k: k, n: 0 }; adet[k.id].n++; });
    barCiz('Ekleniyor…');
    W.ticimaxApi.cart.addToCartProducts({ CartProducts: Object.keys(adet).map(function (id) {
      var a = adet[id]; return { AsortiUrunKartId: 0, KampanyaId: 0, UrunKartId: +id, UrunId: a.k.vid, BagliUrunId: 0, Adet: a.n, UrunNot: '', FormId: '' };
    }), IsIntegral: false }, function (r) {
      if (!r || r.isError) { barCiz('Eklenemedi, ürün sayfasından deneyin'); setTimeout(barCiz, 3000); return; }
      try { if (W.cart) { W.cart.clearCache && W.cart.clearCache(); W.cart.get.model.cart = r.cart; W.cart.render && W.cart.render.all && W.cart.render.all(); } } catch (e) {}
      barCiz('✓ Set sepette (indirim henüz uygulanmaz)');
    });
  }

  function listeCiz() {
    liste.textContent = '';
    URUNLER.forEach(function (k) {
      var d = el('div', 'urun'), a = el('a'); a.href = k.url; a.target = '_blank';
      var im = el('img'); im.src = k.img; im.alt = k.ad; im.loading = 'lazy'; a.appendChild(im); d.appendChild(a);
      var b = el('button', 'ekle', '+'); b.setAttribute('aria-label', 'Sete ekle');
      b.onclick = function () { if (SECIM.length < 6) { SECIM.push(k); barCiz(); } };
      d.appendChild(b); d.appendChild(el('div', 'ad', k.ad)); d.appendChild(el('div', 'fy', tl(k.fiyat)));
      liste.appendChild(d);
    });
  }

  function yukle() {
    if (yuklendi) return; yuklendi = true;
    liste.textContent = 'Ürünler yükleniyor…';
    fetch('/toyo-steel', { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (t) {
      var dom = new DOMParser().parseFromString(t, 'text/html');
      [].forEach.call(dom.querySelectorAll('.productItem'), function (c) {
        var a = c.querySelector('a.detailLink'), det = c.querySelector('.productDetail'), im = c.querySelector('img'), f = c.querySelector('.discountPriceSpan');
        if (!a || !det || !im || !f || /tükendi|stokta yok/i.test(c.textContent)) return;
        var fiyat = parseFloat(f.textContent.replace(/[^\d,]/g, '').replace(',', '.'));
        if (!fiyat) return;
        URUNLER.push({ id: +a.dataset.id, vid: +det.dataset.variantId, ad: (a.getAttribute('title') || '').replace(/ Tool Storage Box/i, '').replace(/ Metal Saklama Kutusu/i, ''), url: a.getAttribute('href'), img: (im.getAttribute('data-original') || im.src).replace('width=1000', 'width=500'), fiyat: fiyat });
      });
      if (URUNLER.length) listeCiz(); else liste.textContent = 'Ürünler okunamadı.';
    }).catch(function () { yuklendi = false; liste.textContent = 'Ürünler okunamadı, tekrar açın.'; });
  }

  function ac() { D.body.appendChild(kok); kok.style.display = 'block'; D.documentElement.style.overflow = 'hidden'; yukle(); }
  function kapat() { kok.style.display = 'none'; D.documentElement.style.overflow = ''; if (location.hash === '#toyo-set') history.replaceState(null, '', location.pathname); }

  function kur() {
    var st = el('style'); st.textContent = css; D.head.appendChild(st);
    kok = el('div'); kok.id = 'ts';
    var x = el('button', 'kapat', 'Kapat'); x.onclick = kapat; kok.appendChild(x);
    var ic = el('div', 'ic');
    ic.appendChild(el('div', 'alt', 'Toyo Steel'));
    ic.appendChild(el('h2', null, 'Kendi Toyo Steel setinizi oluşturun'));
    ic.appendChild(el('p', 'alt', 'En fazla 6 kutu seçin; set büyüdükçe indirim artar.'));
    ic.appendChild(el('div', 'not', 'DENEME EKRANI: yalnız Sinan, Esad ve Kader Hanım görür. İndirim oranları (2 üründe %5, 3’te %7, 4’te %10, 5’te %12, 6’da %15) geçicidir; oran güncellenecek, Kader Hanım belirleyecek. Sepete henüz indirim uygulanmaz.'));
    liste = el('div', 'grid'); ic.appendChild(liste); kok.appendChild(ic);
    bar = el('div', 'bar'); kok.appendChild(bar); D.body.appendChild(kok); barCiz();
    var yer = D.getElementById('umz-sanaozel');
    var b = el('button', null, 'Toyo Steel: kendi setinizi oluşturun (deneme)'); b.id = 'ts-ac'; b.type = 'button'; b.onclick = ac;
    if (yer) yer.parentNode.insertBefore(b, yer); else D.body.appendChild(b);
    W.addEventListener('hashchange', function () { if (location.hash === '#toyo-set') ac(); });
    if (location.hash === '#toyo-set') ac();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', kur); else kur();
})();
