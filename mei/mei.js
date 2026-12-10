/* Mei — Unmei Kişiye Özel Asistan (tarayıcı bileşeni). Tek dosya, bağımlılık yok, Shadow DOM.
 * Kapı: AYAR.kapi=true iken yalnız giriş yapmış + üye numarası listede olanlara açılır (Ticimax globalModel). Kapı yoksa herkese.
 * Güvenlik: sunucu istemci kimliğine güvenmez; üyenin siparişleri üyenin KENDİ oturumundan (aynı köken Ticimax servisi) alınır,
 * adres/telefon/e-posta/tutar sunucuya gitmez. Stok alarmı üyenin kendi oturumuyla sitenin kendi servisinden kurulur (kullanıcı düğmeye basınca).
 * Sunucuya ulaşılamazsa düğme hiç görünmez (siteyi etkilemez). */
(function (W, D) {
  'use strict';
  if (W.__MEI) return; W.__MEI = true;
  var A = Object.assign({ api: '', kapi: true, uyeler: [14930, 9429, 9586, 1], demo: false, renk: '#8b1d2c', alt: 88 }, W.MEI_AYAR || {});
  var YASAK = /^\/(checkout|hesabim|uyegiris|uye-girisi|uyeol|uye-ol|sepetim|sepet|odeme|siparis|sifremiunuttum|sifremi-unuttum|giris|login|auth)/i;
  if (YASAK.test(W.location.pathname)) return;
  var g = W.globalModel || {};
  var girisli = g.isAuthenticated === true && g.member && g.member.memberId > 0;
  if (A.kapi && !(girisli && A.uyeler.indexOf(+g.member.memberId) >= 0)) return;

  function temiz(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>{}\[\]`]/g, ' ').trim().slice(0, n || 120); }
  var tl = function (v) { return Number(v).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' TL'; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* --- üye köprüsü: yalnız beyaz listeli özet --- */
  async function uyeOzeti() {
    var gm = W.globalModel || {};
    if (A.demo) return null;
    if (gm.isAuthenticated !== true || !(gm.member && gm.member.memberId > 0)) return null;
    var o = { girisli: true, ad: temiz(gm.member.memberFirstName, 40), siparisler: [] };
    try {
      var r = await fetch('/api/member/GetMyOrderDetailList', { credentials: 'same-origin' });
      if (r.ok) (await r.json()).orders.slice(0, 8).forEach(function (s) {
        o.siparisler.push({ siparis_no: temiz(s.siparisNo, 30), tarih: temiz(s.siparisTarihi, 10), durum_kodu: +s.durum, durum_metni: temiz(s.siparisDurumu, 40),
          kargo_firmasi: temiz(s.kargoFirma, 40), takip_no: temiz(s.kargoTakipNo, 40), urun: temiz(s.urunAdi, 120) });
      });
    } catch (e) { /* siparişsiz devam */ }
    return o;
  }

  /* --- ağ --- */
  function post(yol, govde) {
    return fetch(A.api + yol, { method: 'POST', headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' }, body: JSON.stringify(govde) }).then(function (r) { return r.json(); });
  }
  var oid = null;
  try { oid = W.sessionStorage.getItem('mei-oid'); } catch (e) {}

  /* --- arayüz --- */
  var host = D.createElement('div'); host.id = 'mei-kok'; var kok = host.attachShadow({ mode: 'open' });
  var css = '*{box-sizing:border-box}:host{all:initial}.d{position:fixed;right:18px;bottom:' + (A.demo ? 18 : A.alt) + 'px;z-index:2147483000;font:14px/1.45 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#222}.d.ac{z-index:2147483647}' +
    '.fab{width:58px;height:58px;border-radius:50%;border:0;background:' + A.renk + ';color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px #0004;display:flex;align-items:center;justify-content:center}' +
    '.p{display:none;position:absolute;right:0;bottom:70px;width:384px;height:min(600px,calc(100vh - ' + ((A.demo ? 18 : A.alt) + 96) + 'px));background:#fff;border-radius:16px;box-shadow:0 12px 40px #0004;overflow:hidden;flex-direction:column}' +
    '.d.ac .p{display:flex}.b{background:#1f1a17;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}.b b{font-size:15px}.b small{display:block;opacity:.7;font-size:11px}.b button{margin-left:auto;background:none;border:0;color:#fff;font-size:20px;cursor:pointer}' +
    '.t{display:flex;border-bottom:1px solid #eee}.t button{flex:1;padding:9px;border:0;background:#fff;font:inherit;font-weight:600;color:#777;cursor:pointer;border-bottom:2px solid transparent}.t button.on{color:' + A.renk + ';border-color:' + A.renk + '}' +
    '.m{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:9px;background:#faf8f5}.s{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}' +
    '.a{background:#fff;border:1px solid #e7e1d8;border-bottom-left-radius:4px;align-self:flex-start}.u{background:' + A.renk + ';color:#fff;border-bottom-right-radius:4px;align-self:flex-end}.s a{color:' + A.renk + ';font-weight:600;word-break:break-all}.u a{color:#fff}' +
    '.kk{position:absolute;right:0;bottom:70px;width:270px;background:#fff;border:1px solid #e7e1d8;border-radius:14px;box-shadow:0 10px 30px #0003;padding:14px 14px 12px}.d.ac .kk{display:none}.kk .ka{border:1px solid ' + A.renk + ';background:#fff;color:' + A.renk + ';border-radius:18px;padding:6px 12px;font:inherit;cursor:pointer}.al{padding:6px 10px 0;background:#fff;border-top:1px solid #eee}.al button{width:100%;border:1px dashed ' + A.renk + ';background:#fbf6f6;color:' + A.renk + ';border-radius:12px;padding:6px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}.kk .kx{position:absolute;right:6px;top:4px;border:0;background:none;font-size:18px;color:#999;cursor:pointer}.kk div{padding-right:14px;margin-bottom:10px}.kk .kg{border:0;background:' + A.renk + ';color:#fff;border-radius:18px;padding:7px 16px;font:inherit;cursor:pointer}' +
    '.c{display:flex;gap:6px;flex-wrap:wrap}.c button{border:1px solid #d9d2c7;background:#fff;border-radius:14px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}' +
    '.k{display:flex;gap:10px;background:#fff;border:1px solid #e7e1d8;border-radius:12px;padding:8px;align-self:stretch;position:relative}.k img{width:74px;height:74px;object-fit:contain;background:#f4f1ec;border-radius:8px;flex:none}' +
    '.k .i{font-size:12.5px;line-height:1.35;min-width:0}.k b{display:block;font-size:13px;color:#222;text-decoration:none}.k a.ad{color:#222;text-decoration:none}.k s{color:#999;margin-right:5px}.k .f{color:' + A.renk + ';font-weight:700}.v{color:#2a7a3b;font-size:12px}.y{color:#a33;font-size:12px}' +
    '.h{margin-top:4px;border:1px solid ' + A.renk + ';background:#fff;color:' + A.renk + ';border-radius:12px;padding:3px 9px;font:inherit;font-size:12px;cursor:pointer}.h[disabled]{opacity:.6;cursor:default}' +
    'form{display:flex;gap:8px;padding:10px;border-top:1px solid #eee;background:#fff}input{flex:1;border:1px solid #d9d2c7;border-radius:20px;padding:9px 13px;font:inherit;outline:none}form button{border:0;background:' + A.renk + ';color:#fff;border-radius:20px;padding:0 16px;font:inherit;cursor:pointer}' +
    '.bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;align-items:center}.bt button{border:1px solid #d9d2c7;background:#fff;color:#333;border-radius:12px;padding:3px 9px;font:inherit;font-size:12px;cursor:pointer}.bt button.sp{background:' + A.renk + ';color:#fff;border-color:' + A.renk + ';font-weight:600}.bt button.fv{padding:3px 8px;color:' + A.renk + ';font-size:14px;line-height:1}.bt button[disabled]{opacity:.65;cursor:default}' +
    '.fl{display:none;gap:6px;flex-wrap:wrap;padding:8px 12px;border-bottom:1px solid #eee;background:#fff;align-items:center}.fl.on{display:flex}.fl button.ch{border:1px solid #d9d2c7;background:#fff;border-radius:14px;padding:4px 11px;font:inherit;font-size:12.5px;cursor:pointer}.fl button.ch.on{background:' + A.renk + ';color:#fff;border-color:' + A.renk + '}.fl select{border:1px solid #d9d2c7;border-radius:14px;padding:4px 8px;font:inherit;font-size:12.5px;background:#fff;max-width:46%}' +
    '.pl{width:100%;font-size:11.5px;color:#888;margin:2px 0}.dh{align-self:stretch;border:1px dashed #cfc7ba;background:#fff;border-radius:12px;padding:8px;text-align:center;color:' + A.renk + ';font:inherit;font-weight:600;cursor:pointer}.sc{font-size:12px;color:#888;align-self:flex-start;padding:0 4px}' +
    '.n{font-size:10.5px;color:#999;text-align:center;padding:0 8px 6px;background:#fff}.bos{color:#888;text-align:center;padding:18px 8px}@media(max-width:520px){.d{right:10px;bottom:' + (A.demo ? 10 : 80) + 'px}.p{position:fixed;inset:0;width:auto;height:auto;border-radius:0}input,.fl select{font-size:16px}input{min-width:0}}';
  kok.innerHTML = '<style>' + css + '</style><div class="d"><div class="p"><div class="b"><div><b>Mei</b><small>Unmei Kişiye Özel Asistan</small></div><button aria-label="Kapat" id="x">×</button></div>' +
    '<div class="t"><button class="on" id="t1">Sohbet</button><button id="t2">Ürün ara</button><button id="t3">İndirimli</button></div>' +
    '<div class="fl" id="fl"><button class="ch" id="fi">İndirimli</button><select id="fm" aria-label="Marka"><option value="">Marka</option></select><select id="fo" aria-label="Sırala"><option value="">Önerilen</option><option value="fiyat_artan">Fiyat: artan</option><option value="fiyat_azalan">Fiyat: azalan</option><option value="indirim">En çok indirimli</option></select></div>' +
    '<div class="m" id="m"></div><div class="m" id="ar" style="display:none"></div>' +
    '<div class="al" id="al"><button type="button" id="ak">✒️ 45 sn\'de sana uygun dolma kalemi bul</button></div><form id="f"><input id="i" placeholder="Bir şey sorun…" autocomplete="off" maxlength="300"><button>Gönder</button></form><div class="n">Mei bir yapay zekâ asistanıdır; hata yapabilir. Önemli konularda müşteri hizmetlerine danışın.</div></div>' +
    '<button class="fab" id="fb" aria-label="Mei ile konuş">Mei</button></div>';
  var $ = function (id) { return kok.getElementById(id); };
  var M = $('m'), AR = $('ar'), I = $('i'), DK = kok.querySelector('.d'), mod = 'sohbet';

  function ekle(c, x, hedef) { var d = D.createElement('div'); d.className = 's ' + c; d.innerHTML = esc(x).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); (hedef || M).appendChild(d); (hedef || M).scrollTop = 1e9; return d; }
  var VAR = {};                                                   // ürün id -> {vid, tek}
  function detay(id) {
    if (VAR[id]) return Promise.resolve(VAR[id]);
    return new Promise(function (res) {
      if (!(W.ticimaxApi && W.ticimaxApi.product && W.ticimaxApi.product.getProductDetail)) return res(null);
      W.ticimaxApi.product.getProductDetail({ ProductId: +id }, function (r) {
        var m = r && r.detailModel; if (!m) return res(null);
        var vd = m.productVariantData, cok = vd && (Array.isArray(vd) ? vd.length : Object.keys(vd).length) > 0;
        res(VAR[id] = { vid: +m.mainVariantId || +id, tek: !cok });
      });
    });
  }
  function girisGerek(b, y) { b.textContent = y || 'Önce üye girişi yapın'; setTimeout(function () { b.disabled = false; }, 2500); }
  function sepeteEkle(k, b, hedef) {
    if (!(W.ticimaxApi && W.ticimaxApi.cart && W.ticimaxApi.cart.addToCartProducts)) { W.open(k.url, '_blank'); return; }
    b.disabled = true; b.textContent = 'Ekleniyor…';
    detay(k.id).then(function (v) {
      if (!v || !v.tek) { b.disabled = false; b.textContent = 'Seçenek seçin →'; W.open(k.url, '_blank'); return; }
      W.ticimaxApi.cart.addToCartProducts({ CartProducts: [{ AsortiUrunKartId: 0, KampanyaId: 0, UrunKartId: +k.id, UrunId: v.vid, BagliUrunId: 0, Adet: 1, UrunNot: '', FormId: '' }], IsIntegral: false }, function (r) {
        if (!r || r.isError) { b.disabled = false; b.textContent = 'Olmadı, ürün sayfasından deneyin'; return; }
        try { if (W.cart) { W.cart.clearCache && W.cart.clearCache(); W.cart.get.model.cart = r.cart; W.cart.render && W.cart.render.all && W.cart.render.all(); } } catch (e) {}
        b.textContent = '✓ Sepette'; b.classList.remove('sp'); olay('sepete', k.id); yaninaGoster(k, hedef || M);
      });
    });
  }
  function favoriEkle(k, b) {
    var gm = W.globalModel || {};
    if (gm.isAuthenticated !== true) return girisGerek(b, 'Giriş yapın');
    if (!(W.ticimaxApi && W.ticimaxApi.member && W.ticimaxApi.member.addFavoriteProduct)) { W.open(k.url, '_blank'); return; }
    b.disabled = true;
    detay(k.id).then(function (v) {
      W.ticimaxApi.member.addFavoriteProduct({ GroupId: -1, ProductId: +k.id, VariantId: v ? v.vid : +k.id, Quantity: 1 }, function (r) {
        if (r && r.isError) { b.disabled = false; return girisGerek(b, r.errorCode === 'ERR_AUTH' ? 'Giriş yapın' : '♡'); }
        b.textContent = '♥'; olay('favori', k.id); try { W.UpdateFavoriler && W.UpdateFavoriler(); } catch (e) {}
      });
    });
  }
  function yaninaGoster(k, hedef) {
    fetch(A.api + '/api/yanina?id=' + encodeURIComponent(k.id), { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      var l = (r.sonuc || []).slice(0, 2); if (!l.length) return;
      ekle('a', 'Yanına önerilir 👇'.replace(' 👇', ''), hedef);
      l.forEach(function (x) { ekle('a', x.neden, hedef); kart(x, hedef); });
    }).catch(function () {});
  }
  function benzerGoster(k, hedef, kutu) {
    var b = kutu.querySelector('.bn'); b.disabled = true; b.textContent = 'Aranıyor…';
    fetch(A.api + '/api/benzer?id=' + encodeURIComponent(k.id), { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      b.disabled = false; b.textContent = 'Benzer';
      if (!r.sonuc || !r.sonuc.length) { ekle('a', 'Bu ürüne benzer stoklu ürün bulamadım.', hedef); return; }
      ekle('a', '“' + k.ad.slice(0, 60) + '” için benzerler:', hedef); r.sonuc.forEach(function (x) { kart(x, hedef); });
    }).catch(function () { b.disabled = false; b.textContent = 'Benzer'; });
  }
  function kart(k, hedef) {
    var d = D.createElement('div'); d.className = 'k';
    var fiyat = k.ind ? '<s>' + tl(k.fiyat) + '</s><span class="f">' + tl(k.ind) + '</span>' : '<span class="f">' + tl(k.fiyat) + '</span>';
    d.innerHTML = '<a href="' + esc(k.url) + '" target="_blank" rel="noopener"><img src="' + esc(k.img || '') + '" alt="" loading="lazy"></a><div class="i"><a class="ad" href="' + esc(k.url) + '" target="_blank" rel="noopener"><b>' + esc(k.ad) + '</b></a>' + fiyat + '<br>' +
      (k.stoklu ? '' : '<span class="y">Şu an stokta yok</span>') + '<div class="bt"></div></div>';
    var bt = d.querySelector('.bt');
    function dugme(cls, txt, fn, ad) { var b = D.createElement('button'); b.className = cls; b.textContent = txt; if (ad) b.setAttribute('aria-label', ad); b.onclick = function () { fn(b); }; bt.appendChild(b); return b; }
    if (k.stoklu) dugme('sp', 'Sepete ekle', function (b) { sepeteEkle(k, b, hedef || M); });
    else dugme('', 'Stoğa girince haber ver', function (b) { haberVer(k.id, b); });
    dugme('fv', '♡', function (b) { favoriEkle(k, b); }, 'Favorilere ekle');
    dugme('bn', 'Benzer', function (b) { benzerGoster(k, hedef || M, d); });
    (hedef || M).appendChild(d); (hedef || M).scrollTop = 1e9;
  }
  function haberVer(id, b) {
    var gm = W.globalModel || {};
    if (gm.isAuthenticated !== true) { b.textContent = 'Önce üye girişi yapın'; return; }
    if (!(W.ticimaxApi && W.ticimaxApi.member && W.ticimaxApi.member.saveStockAlert)) { b.textContent = 'Ürün sayfasından açın'; return; }
    b.disabled = true; b.textContent = 'Kaydediliyor…';
    W.ticimaxApi.member.saveStockAlert({ ProductId: +id }, function (r) {
      if (r && r.isError) { b.disabled = false; b.textContent = r.errorCode === 'ERR_AUTH' ? 'Önce üye girişi yapın' : 'Olmadı, ürün sayfasından deneyin'; }
      else { b.textContent = '✓ Haber vereceğiz'; olay('stok_alarmi', id); }
    });
  }

  function topluEkle(liste) {
    var st = liste.filter(function (k) { return k.stoklu; }); if (st.length < 2) return;
    var b = D.createElement('button'); b.className = 'dh'; b.textContent = 'Bu ürünleri sepete ekle (' + st.length + ')'; M.appendChild(b);
    b.onclick = function () {
      if (!(W.ticimaxApi && W.ticimaxApi.cart && W.ticimaxApi.cart.addToCartProducts)) return;
      b.disabled = true; b.textContent = 'Ekleniyor…';
      Promise.all(st.map(function (k) { return detay(k.id).then(function (v) { return { k: k, v: v }; }); })).then(function (l) {
        var ok = l.filter(function (x) { return x.v && x.v.tek; }), kalan = l.length - ok.length;
        if (!ok.length) { b.disabled = false; b.textContent = 'Seçenekli ürünler: kartlardan seçin'; return; }
        W.ticimaxApi.cart.addToCartProducts({ CartProducts: ok.map(function (x) { return { AsortiUrunKartId: 0, KampanyaId: 0, UrunKartId: +x.k.id, UrunId: x.v.vid, BagliUrunId: 0, Adet: 1, UrunNot: '', FormId: '' }; }), IsIntegral: false }, function (r) {
          if (!r || r.isError) { b.disabled = false; b.textContent = 'Olmadı, kartlardan tek tek deneyin'; return; }
          try { if (W.cart) { W.cart.clearCache && W.cart.clearCache(); W.cart.get.model.cart = r.cart; W.cart.render && W.cart.render.all && W.cart.render.all(); } } catch (e) {}
          b.textContent = '✓ ' + ok.length + ' ürün sepette' + (kalan ? ' (' + kalan + ' ürün seçenekli: kartından seçin)' : '');
        });
      });
    };
  }
  /* --- olay sayacı (kimlik gönderilmez) --- */
  function olay(tur, id) { try { post('/api/olay', { tur: tur, id: String(id || '') }).catch(function () {}); } catch (e) {} }

  /* --- sepet --- */
  function sepetOku() {
    try {
      var c = W.cart && W.cart.get && W.cart.get.model && W.cart.get.model.cart;
      var l = (c && c.products) || [];
      return { toplam: +(c && c.totalBasketPrice) || 0, urunler: l.slice(0, 10).map(function (p) { return { id: p.productId, ad: temiz(p.productName, 120), adet: +p.piece || 1 }; }) };
    } catch (e) { return { toplam: 0, urunler: [] }; }
  }
  var sepetBakildi = false;
  function sepetOner() {
    if (sepetBakildi) return; var sp = sepetOku(); if (!sp.urunler.length) return;
    sepetBakildi = true;
    post('/api/sepet', { idler: sp.urunler.map(function (u) { return u.id; }), toplam: sp.toplam }).then(function (r) {
      var l = (r && r.sonuc) || []; if (!l.length && !(r && r.kargo_kalan)) return;
      var ust = M.scrollTop;
      ekle('a', 'Sepetinde ' + sp.urunler.length + ' ürün var.' + (r.kargo_kalan ? ' Ücretsiz kargoya ' + tl(r.kargo_kalan) + ' kaldı.' : '') + (l.length ? ' Yanına şunlar iyi gider:' : ''));
      l.forEach(function (x) { ekle('a', x.neden); kart(x, M); });
      M.scrollTop = ust;
    }).catch(function () { sepetBakildi = false; });
  }

  /* --- karşılama: geçmiş siparişten öneri + Elite'e kalan tutar (günde bir kez küçük kutu) --- */
  function seviyeSatiri() {
    try {
      var k = JSON.parse(W.localStorage.getItem('umz-sv') || 'null');   // Sana Özel'in hesapladığı değer: iki ekranda aynı rakam
      var gm = W.globalModel || {};
      if (!k || !k.e || k.t == null || +k.u !== +gm.member.memberId) return '';
      var sira = 0; k.e.forEach(function (e, i) { if (e[0] === k.s) sira = i; });
      var sonraki = k.e[sira + 1]; if (!sonraki) return k.s + ' üyesin.';
      return sonraki[0] + ' seviyesine ' + tl(Math.ceil(sonraki[1] - k.t)) + ' kaldı.';
    } catch (e) { return ''; }
  }
  /* son siparişlerdeki ürünler: yalnız ürün no + adı sunucuya gider (sipariş no, adres, tutar gitmez) */
  async function alinanlar() {
    var l = [];
    try {
      var r = await (await fetch('/api/member/GetMyOrderDetailList', { credentials: 'same-origin' })).json();
      var son = (r.orders || []).filter(function (s) { return s.durum !== 8 && s.durum !== 9; }).slice(0, 3);
      for (var i = 0; i < son.length; i++) {
        var d = await (await fetch('/api/member/GetOrderDetailV2?siparisId=' + encodeURIComponent(son[i].siparisID), { credentials: 'same-origin' })).json();
        (d.urunler || []).forEach(function (u) { if (l.length < 8) l.push({ id: u.urunKartiID, ad: temiz(u.urunAdi, 120) }); });
      }
    } catch (e) { /* siparişsiz devam */ }
    return l;
  }
  function oneAl() { D.body.appendChild(host); var m = $('m'); m.scrollTop = 1e9; }
  function karsilama() {
    var gm = W.globalModel || {};
    if (gm.isAuthenticated !== true || !gm.member) return;
    var bugun = new Date().toDateString();
    try { if (W.localStorage.getItem('mei-karsila') === bugun) return; } catch (e) {}
    alinanlar().then(function (urunler) {
      return (urunler.length ? post('/api/karsila', { urunler: urunler }) : Promise.resolve({ sonuc: [] })).then(function (r) {
        var oneriler = (r && r.sonuc) || [], sv = seviyeSatiri();
        if (!oneriler.length && !sv) return;
        if (DK.classList.contains('ac')) return;                 // müşteri zaten konuşuyor, araya girme
        var ad = temiz(gm.member.memberFirstName, 30);
        var kutu = D.createElement('div'); kutu.className = 'kk';
        kutu.innerHTML = '<button type="button" class="kx" aria-label="Kapat">×</button><div>Merhaba ' + esc(ad) + '! ' + esc(sv) + (oneriler.length ? ' Senin için ' + oneriler.length + ' öneri hazırladım.' : '') + '</div><button type="button" class="kg">Göz at</button> <button type="button" class="ka">45 sn kalem anketi</button>';
        DK.appendChild(kutu);
        try { W.localStorage.setItem('mei-karsila', bugun); } catch (e) {}
        olay('karsila_goster');
        kutu.querySelector('.kx').onclick = function () { kutu.remove(); };
        kutu.querySelector('.ka').onclick = function () { kutu.remove(); olay('karsila_ac'); sepetBakildi = true; sekme('sohbet'); DK.classList.add('ac'); oneAl(); anketBaslat(); };
        kutu.querySelector('.kg').onclick = function () {
          kutu.remove(); olay('karsila_ac'); sepetBakildi = true; sekme('sohbet'); DK.classList.add('ac'); oneAl();
          var ilk = ekle('a', 'Merhaba ' + ad + '! ' + (sv ? sv + ' ' : '') + (oneriler.length ? 'Geçmiş alışverişine bakıp bunları seçtim:' : ''));
          oneriler.forEach(function (x) { ekle('a', x.neden); kart(x, M); });
          M.scrollTop = ilk.offsetTop - M.offsetTop - 8;
        };
      });
    }).catch(function () {});
  }

  /* --- 45 saniyelik dolma kalem anketi --- */
  function anketBaslat() {
    olay('anket_basla'); [].forEach.call(M.querySelectorAll('.anket'), function (e) { e.remove(); });
    fetch(A.api + '/api/anket_soru', { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      var cevap = {}, i = 0;
      ekle('a', '4 kısa soru, 45 saniye. Sonunda sana uygun kalemleri göstereceğim.');
      (function sor() {
        var q = r.sorular[i];
        if (!q) {
          post('/api/anket', { cevap: cevap }).then(function (s) {
            if (!s.sonuc || !s.sonuc.length) { ekle('a', 'Bu bütçede stokta uygun dolma kalem bulamadım. Bütçeyi değiştirip tekrar deneyebilirsin.'); return; }
            var bas = ekle('a', 'Cevaplarına göre önerilerim:');
            s.sonuc.forEach(function (x) { if (x.uc_uyumlu === false && cevap.uc !== 'Bilmiyorum') ekle('a', 'Bu modelin uç kalınlığını ürün sayfasından kontrol et:'); kart(x, M); });
            M.scrollTop = bas.offsetTop - M.offsetTop - 8;
          });
          return;
        }
        ekle('a', (i + 1) + '/4 · ' + q.s);
        var c = D.createElement('div'); c.className = 'c anket';
        q.c.forEach(function (secenek) {
          var b = D.createElement('button'); b.type = 'button'; b.textContent = secenek;
          b.onclick = function () { c.remove(); ekle('u', secenek); cevap[q.k] = secenek; i++; sor(); };
          c.appendChild(b);
        });
        M.appendChild(c); M.scrollTop = 1e9;
      })();
    }).catch(function () { ekle('a', 'Anket şu an açılamadı.'); });
  }
  function butceCip(r) {
    if ((r.kartlar || []).length || !/bütçe/i.test(r.cevap) || !/\?/.test(r.cevap)) return;
    var c = D.createElement('div'); c.className = 'c';
    ['500 TL altı, yeni başlayan', '500–1.500 TL', '1.500–5.000 TL', '5.000 TL üstü, meraklı'].forEach(function (x) { var b = D.createElement('button'); b.textContent = x; b.onclick = function () { gonder('Bütçem ' + x); }; c.appendChild(b); });
    M.appendChild(c); M.scrollTop = 1e9;
  }
  async function gonder(x) {
    x = x.trim(); if (!x) return; I.value = ''; var c = M.querySelector('.c'); if (c) c.remove();
    ekle('u', x); var bek = ekle('a', '…');
    try {
      var ozet = await uyeOzeti();
      var r = await post('/api/sor', { oid: oid, mesaj: x, uye_ozeti: ozet, sepet: sepetOku().urunler.map(function (u) { return { ad: u.ad, adet: u.adet }; }), demo_uye: A.demo && D.getElementById('u') ? D.getElementById('u').checked : false });
      oid = r.oid; try { W.sessionStorage.setItem('mei-oid', oid); } catch (e) {}
      bek.remove(); ekle('a', r.cevap); (r.kartlar || []).forEach(function (k) { kart(k); }); topluEkle(r.kartlar || []); butceCip(r);
    } catch (e) { bek.remove(); ekle('a', 'Şu an bağlanamıyorum, biraz sonra tekrar dener misiniz? Acil durumda: 0530 741 80 18 (hafta içi 08:00-18:30).'); }
  }
  var zaman = null, S = { stoklu: true, ind: false, marka: '', sirala: '', min: '', max: '' };
  var POP = ['kaküno', 'hobonichi', 'uniball', 'esterbrook', 'blackwing', 'leuchtturm'];
  var FIYAT = [['400 TL altı', '', 400], ['400–1.000 TL', 400, 1000], ['1.000–2.000 TL', 1000, 2000], ['2.000 TL üzeri', 2000, '']];
  function sor(q, atla) {
    var p = 'q=' + encodeURIComponent(q.trim()) + '&stoklu=' + (S.stoklu ? 1 : 0) + '&indirimli=' + (S.ind ? 1 : 0) + '&marka=' + encodeURIComponent(S.marka) + '&sirala=' + S.sirala + '&min=' + S.min + '&max=' + S.max + '&atla=' + (atla || 0);
    return fetch(A.api + '/api/ara?' + p, { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); });
  }
  function filtreVar() { return S.ind || S.marka || S.min !== '' || S.max !== ''; }
  function ara(q, atla) {
    atla = atla || 0; if (!atla) AR.innerHTML = '';
    if (q.trim().length < 2 && !filtreVar()) { bosEkran(); return; }
    sor(q, atla).then(function (r) {
      var eski = AR.querySelector('.dh'); if (eski) eski.remove();
      if (!atla) {
        if (r.marka_pasif && r.marka_pasif.length) ekle('a', r.marka_pasif[0] + ' markası şu an satışta değil. Benzerlerine bakabilirsiniz.', AR);
        if (!atla && r.tukenen && r.tukenen.length) { ekle('a', 'Aradığınız model şu an stokta yok. Stoğa girince haber verebiliriz:', AR); kart(Object.assign({ stoklu: false, ind: null }, r.tukenen[0], { stoklu: false }), AR); }
        if (!r.sonuc.length && !r.alternatif.length && !(r.tukenen && r.tukenen.length)) { AR.innerHTML += '<div class="bos">Sonuç bulamadım. Filtreleri gevşetin ya da Sohbet sekmesinde Mei\'ye sorun.</div>'; return; }
        var sy = D.createElement('div'); sy.className = 'sc'; sy.textContent = r.toplam + ' ürün'; AR.appendChild(sy);
      }
      r.sonuc.forEach(function (k) { kart(k, AR); });
      if (!atla && r.alternatif.length) { ekle('a', 'Aynı fiyat bandında stoktaki seçenekler:', AR); r.alternatif.forEach(function (k) { kart(Object.assign({ stoklu: true, ind: null }, k), AR); }); }
      if (r.sonuc.length >= 8 && r.toplam > atla + 8) { var dh = D.createElement('button'); dh.className = 'dh'; dh.textContent = 'Daha fazla ürün göster'; dh.onclick = function () { ara(q, atla + 8); }; AR.appendChild(dh); }
      if (!atla) AR.scrollTop = 0;
    }).catch(function () { AR.innerHTML = '<div class="bos">Şu an arama yapılamıyor.</div>'; });
  }
  function bosEkran() {
    AR.innerHTML = '<div class="pl">Popüler aramalar</div>'; var c = D.createElement('div'); c.className = 'c';
    POP.forEach(function (x) { var b = D.createElement('button'); b.textContent = x; b.onclick = function () { I.value = x; ara(x); }; c.appendChild(b); }); AR.appendChild(c);
    var pl = D.createElement('div'); pl.className = 'pl'; pl.textContent = 'Fiyata göre'; AR.appendChild(pl); var c2 = D.createElement('div'); c2.className = 'c';
    FIYAT.forEach(function (f) { var b = D.createElement('button'); b.textContent = f[0]; b.onclick = function () { S.min = f[1]; S.max = f[2]; ara(I.value); }; c2.appendChild(b); }); AR.appendChild(c2);
    var bk = D.createElement('div'); bk.className = 'bos'; bk.textContent = 'Marka, model ya da ürün adı yazın. Yazım hatası olsa da bulurum.'; AR.appendChild(bk);
  }
  var FL = $('fl'), FM = $('fm');
  fetch(A.api + '/api/filtre', { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (f) {
    f.markalar.filter(function (x) { return x[1] >= 3; }).sort(function (a, b) { return a[0].localeCompare(b[0], 'tr'); }).forEach(function (x) { var o = D.createElement('option'); o.value = x[0]; o.textContent = x[0] + ' (' + x[1] + ')'; FM.appendChild(o); });
  }).catch(function () {});
  $('fi').onclick = function () { S.ind = !S.ind; $('fi').classList.toggle('on', S.ind); ara(I.value); };
  FM.onchange = function () { S.marka = FM.value; ara(I.value); };
  $('fo').onchange = function () { S.sirala = $('fo').value; ara(I.value); };
  function sekme(m) {
    mod = m; $('t1').className = m === 'sohbet' ? 'on' : ''; $('t2').className = m === 'ara' ? 'on' : ''; $('t3').className = m === 'ind' ? 'on' : '';
    M.style.display = m === 'sohbet' ? 'flex' : 'none'; $('al').style.display = m === 'sohbet' ? '' : 'none'; AR.style.display = m === 'sohbet' ? 'none' : 'flex'; FL.classList.toggle('on', m !== 'sohbet');
    I.placeholder = m === 'sohbet' ? 'Bir şey sorun…' : (m === 'ind' ? 'İndirimli ürünlerde ara…' : 'Ürün ara…'); I.value = '';
    if (m !== 'sohbet') { S.ind = m === 'ind'; $('fi').classList.toggle('on', S.ind); $('fi').style.display = m === 'ind' ? 'none' : ''; if (m === 'ind') S.sirala = $('fo').value = 'indirim'; else if ($('fo').value === 'indirim') S.sirala = $('fo').value = ''; S.min = S.max = ''; ara(''); }
    I.focus();
  }
  $('t1').onclick = function () { sekme('sohbet'); }; $('t2').onclick = function () { sekme('ara'); }; $('t3').onclick = function () { sekme('ind'); };
  $('f').onsubmit = function (e) { e.preventDefault(); if (mod === 'sohbet') gonder(I.value); else ara(I.value); };
  I.oninput = function () { if (mod !== 'sohbet') { clearTimeout(zaman); zaman = setTimeout(function () { ara(I.value); }, 260); } };
  $('fb').onclick = function () { DK.classList.toggle('ac'); if (DK.classList.contains('ac')) { oneAl(); I.focus(); var kk = DK.querySelector('.kk'); if (kk) kk.remove(); sepetOner(); } }; $('x').onclick = function () { DK.classList.remove('ac'); };

  ekle('a', 'Merhaba, ben Mei! Ürün bulabilir, hediye önerebilir, siparişinizin kargo durumuna bakabilir, iade ve kampanyalar hakkında yardımcı olabilirim.');
  var ch = D.createElement('div'); ch.className = 'c'; ['Kargom ne zaman gelir?', 'Birine hediye dolma kalem alacağım', 'İndirimde ne var?', 'İade nasıl yapılır'].forEach(function (x) { var b = D.createElement('button'); b.textContent = x; b.onclick = function () { gonder(x); }; ch.appendChild(b); }); $('ak').onclick = anketBaslat; M.appendChild(ch);

  /* Sana Özel ekranına 'Mei'ye sor' bağlantısı: Sana Özel'in kendi koduna dokunmadan, kapsayıcısının ÜSTÜNE eklenir */
  W.MeiAc = function () { DK.classList.add('ac'); oneAl(); I.focus(); sepetOner(); };
  function sanaOzelBaglan() {
    var SEC = ['#umz-sanaozel', '#umz-deneme', '#sana-ozel', '#umz-seri'];
    function ekleLink() {
      SEC.forEach(function (s) {
        var k = D.querySelector(s); if (!k || !k.parentNode || k.__meiLink) return;
        if (!k.children.length) return;                    // Sana Özel henüz çizmedi
        var a = D.createElement('div'); a.className = 'mei-link'; k.__meiLink = true;
        a.setAttribute('style', 'display:flex;align-items:center;gap:12px;margin:12px auto;max-width:1200px;padding:12px 16px;border:1px solid #e7e1d8;border-radius:12px;background:#faf8f5;font:14px/1.4 Inter,system-ui,sans-serif;color:#222');
        a.innerHTML = '<span style="width:36px;height:36px;border-radius:50%;background:' + A.renk + ';color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;flex:none">Mei</span>' +
          '<span style="flex:1"><b>Mei\'ye sor</b> — ürün bulmak, kargonun nerede olduğunu öğrenmek veya iade için yazın.</span>' +
          '<button type="button" style="border:0;background:' + A.renk + ';color:#fff;border-radius:18px;padding:8px 16px;font:inherit;cursor:pointer;white-space:nowrap">Mei ile konuş</button>';
        a.querySelector('button').onclick = W.MeiAc;
        k.parentNode.insertBefore(a, k);
      });
    }
    ekleLink();
    try { new MutationObserver(ekleLink).observe(D.body, { childList: true, subtree: true }); } catch (e) {}
  }

  /* sunucu ayakta mı? Değilse düğmeyi HİÇ gösterme */
  fetch(A.api + '/api/saglik', { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { if (r.ok) { D.body.appendChild(host); sanaOzelBaglan(); (function bekle(n) { setTimeout(function () { if (n < 8 && !seviyeSatiri()) bekle(n + 1); else karsilama(); }, n ? 1500 : 3000); })(0); } }).catch(function () { /* sessiz */ });
})(window, document);
