/* Mei — Unmei Kişiye Özel Asistan (tarayıcı bileşeni). Tek dosya, bağımlılık yok, Shadow DOM.
 * Kapı: AYAR.kapi=true iken yalnız giriş yapmış + üye numarası listede olanlara açılır (Ticimax globalModel). Kapı yoksa herkese.
 * Güvenlik: sunucu istemci kimliğine güvenmez; üyenin siparişleri üyenin KENDİ oturumundan (aynı köken Ticimax servisi) alınır,
 * adres/telefon/e-posta/tutar sunucuya gitmez. Stok alarmı üyenin kendi oturumuyla sitenin kendi servisinden kurulur (kullanıcı düğmeye basınca).
 * Sunucuya ulaşılamazsa düğme hiç görünmez (siteyi etkilemez). */
(function (W, D) {
  'use strict';
  if (W.__MEI) return; W.__MEI = true;
  var A = Object.assign({ api: '', kapi: true, uyeler: [14930, 9429, 9586], demo: false, renk: '#8b1d2c', alt: 88 }, W.MEI_AYAR || {});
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
  var oid = null, nesil = 0;
  try { oid = W.sessionStorage.getItem('mei-oid'); } catch (e) {}

  /* --- arayüz --- */
  var host = D.createElement('div'); host.id = 'mei-kok'; var kok = host.attachShadow({ mode: 'open' });
  var css = '*{box-sizing:border-box}:host{all:initial}.d{position:fixed;right:18px;bottom:' + (A.demo ? 18 : A.alt) + 'px;z-index:2147483000;font:14px/1.45 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#222}.d.ac{z-index:2147483647}' +
    '.fab{width:58px;height:58px;border-radius:50%;border:0;background:' + A.renk + ';color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px #0004;display:flex;align-items:center;justify-content:center}' +
    '.p{display:none;position:absolute;right:0;bottom:70px;width:384px;height:min(600px,calc(100vh - ' + ((A.demo ? 18 : A.alt) + 96) + 'px));background:#fff;border-radius:16px;box-shadow:0 12px 40px #0004;overflow:hidden;flex-direction:column}' +
    '.d.ac .p{display:flex}.b{background:#1f1a17;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}.b b{font-size:15px}.b small{display:block;opacity:.7;font-size:11px}.b{position:relative;padding-left:22px}.sg{margin-left:auto;display:flex}.b button{background:none;border:0;color:#fff;font-size:20px;line-height:1;cursor:pointer;padding:6px 8px;border-radius:8px}.b .sf:hover,.b .kp:hover{background:#ffffff22}.ip{display:none;position:absolute;right:12px;top:calc(100% - 4px);width:264px;background:#fff;color:#777;border:1px solid #e7e1d8;border-radius:12px;box-shadow:0 10px 30px #0003;padding:10px 13px;font-size:12px;line-height:1.45;z-index:5;pointer-events:none}.ip b{display:block;color:#222;font-size:13px;margin-bottom:3px}.sf:focus-visible+.ip{display:block}@media(hover:hover){.sf:hover+.ip{display:block}}.tt{display:none;position:absolute;left:0;top:0;width:24px;height:24px;cursor:nwse-resize;touch-action:none}.tt:before,.tt:after{content:"";position:absolute;height:2px;border-radius:2px;background:#fff9;transform:rotate(-45deg);transform-origin:center}.tt:before{left:4px;top:9px;width:12px}.tt:after{left:8px;top:13px;width:6px}.tasi .tt{display:block}.tasi .b{cursor:move;user-select:none;touch-action:none}' +
    '.t{display:flex;border-bottom:1px solid #eee}.t button{flex:1;padding:9px;border:0;background:#fff;font:inherit;font-weight:600;color:#777;cursor:pointer;border-bottom:2px solid transparent}.t button.on{color:' + A.renk + ';border-color:' + A.renk + '}' +
    '.m{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:9px;background:#faf8f5}.s{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}' +
    '.a{background:#fff;border:1px solid #e7e1d8;border-bottom-left-radius:4px;align-self:flex-start}.u{background:' + A.renk + ';color:#fff;border-bottom-right-radius:4px;align-self:flex-end}.s a{color:' + A.renk + ';font-weight:600;word-break:break-all}.u a{color:#fff}' +
    '.kk{position:absolute;right:0;bottom:70px;width:270px;background:#fff;border:1px solid #e7e1d8;border-radius:14px;box-shadow:0 10px 30px #0003;padding:14px 14px 12px}.d.ac .kk{display:none}.kk .ka{border:1px solid ' + A.renk + ';background:#fff;color:' + A.renk + ';border-radius:18px;padding:6px 12px;font:inherit;cursor:pointer}.al{padding:6px 10px 0;background:#fff;border-top:1px solid #eee}.al button{width:100%;border:1px dashed ' + A.renk + ';background:#fbf6f6;color:' + A.renk + ';border-radius:12px;padding:6px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}.kk .kx{position:absolute;right:6px;top:4px;border:0;background:none;font-size:18px;color:#999;cursor:pointer}.kk div{padding-right:14px;margin-bottom:10px}.kk .kg{border:0;background:' + A.renk + ';color:#fff;border-radius:18px;padding:7px 16px;font:inherit;cursor:pointer}' +
    '.c{display:flex;gap:6px;flex-wrap:wrap}.c button{border:1px solid #d9d2c7;background:#fff;border-radius:14px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}' +
    '.k{display:flex;flex-wrap:wrap;flex-shrink:0;gap:10px;background:#fff;border:1px solid #e7e1d8;border-radius:12px;padding:8px;align-self:stretch;position:relative}.k img{width:74px;height:74px;object-fit:contain;background:#f4f1ec;border-radius:8px;flex:none}' +
    '.k .i{flex:1;font-size:12.5px;line-height:1.35;min-width:0}.dt{width:100%;max-height:230px;overflow:auto;border-top:1px solid #eee;padding:8px 2px 2px;font-size:12.5px;line-height:1.5;color:#444}.dt p{margin:0 0 7px}.dt p.bk2{font-weight:700;color:#222}.dt a{color:' + A.renk + ';font-weight:600}.k b{display:block;font-size:13px;color:#222;text-decoration:none}.k a.ad{color:#222;text-decoration:none}.k s{color:#999;margin-right:5px}.k .f{color:' + A.renk + ';font-weight:700}.v{color:#2a7a3b;font-size:12px}.y{color:#a33;font-size:12px}' +
    '.vs{margin-top:7px;display:flex;gap:6px;flex-wrap:wrap}.vs div{width:100%;font-size:12px;font-weight:600}.vs button{border:1px solid ' + A.renk + ';background:#fff;color:' + A.renk + ';border-radius:12px;padding:5px 11px;font:inherit;font-size:12.5px;cursor:pointer}.vs button:hover:not([disabled]){background:' + A.renk + ';color:#fff}.vs button[disabled]{border-color:#ddd;color:#aaa;cursor:default}.sg2{display:inline-block;margin-top:6px;color:' + A.renk + ';font-weight:600;font-size:12.5px}.h{margin-top:4px;border:1px solid ' + A.renk + ';background:#fff;color:' + A.renk + ';border-radius:12px;padding:3px 9px;font:inherit;font-size:12px;cursor:pointer}.h[disabled]{opacity:.6;cursor:default}' +
    'form{display:flex;gap:8px;padding:10px;border-top:1px solid #eee;background:#fff}input{flex:1;border:1px solid #d9d2c7;border-radius:20px;padding:9px 13px;font:inherit;outline:none}form button{border:0;background:' + A.renk + ';color:#fff;border-radius:20px;padding:0 16px;font:inherit;cursor:pointer}' +
    '.bt{display:flex;gap:4px;flex-wrap:wrap;margin-top:5px;align-items:center}.bt button{border:1px solid #d9d2c7;background:#fff;color:#333;border-radius:12px;padding:3px 7px;font:inherit;font-size:12px;white-space:nowrap;cursor:pointer}.bt button.dy.on{border-color:' + A.renk + ';color:' + A.renk + ';font-weight:600}.bt button.sp{background:' + A.renk + ';color:#fff;border-color:' + A.renk + ';font-weight:600}.bt button.fv{padding:3px 8px;color:' + A.renk + ';font-size:14px;line-height:1}.bt button[disabled]{opacity:.65;cursor:default}' +
    '.fl{display:none;gap:6px;flex-wrap:wrap;padding:8px 12px;border-bottom:1px solid #eee;background:#fff;align-items:center}.fl.on{display:flex}.fl button.ch{border:1px solid #d9d2c7;background:#fff;border-radius:14px;padding:4px 11px;font:inherit;font-size:12.5px;cursor:pointer}.fl button.ch.on{background:' + A.renk + ';color:#fff;border-color:' + A.renk + '}.fl select{border:1px solid #d9d2c7;border-radius:14px;padding:4px 8px;font:inherit;font-size:12.5px;background:#fff;max-width:46%}' +
    '.ls,.ft{display:flex;flex-direction:column;gap:9px;flex-shrink:0}.ls:empty{display:none}.so{display:flex;gap:6px}.so button,.so a{flex:1;min-width:0;border:1px solid #e7e1d8;background:none;color:#8a837a;border-radius:12px;padding:7px 8px;font:inherit;font-size:11.5px;line-height:1.3;cursor:pointer;text-align:center;text-decoration:none;overflow-wrap:anywhere}.so button:hover,.so a:hover{color:#555;border-color:#cfc7ba}.pl{width:100%;font-size:11.5px;color:#888;margin:2px 0}.dh{align-self:stretch;border:1px dashed #cfc7ba;background:#fff;border-radius:12px;padding:8px;text-align:center;color:' + A.renk + ';font:inherit;font-weight:600;cursor:pointer}.sc{font-size:12px;color:#888;align-self:flex-start;padding:0 4px}' +
    '.bos{color:#888;text-align:center;padding:18px 8px}@media(max-width:520px){.d{right:10px;bottom:' + (A.demo ? 10 : 80) + 'px}.p{position:fixed;inset:0;width:auto;height:auto;border-radius:0}input,.fl select{font-size:16px}input{min-width:0}}';
  kok.innerHTML = '<style>' + css + '</style><div class="d"><div class="p" id="p"><div class="b" id="bs"><span class="tt" id="tt" title="Boyutlandırmak için sürükleyin" aria-hidden="true"></span><div><b>Mei</b><small>Unmei Kişiye Özel Asistan</small></div>' +
    '<span class="sg"><button type="button" class="sf" id="sf" aria-label="Sohbeti sıfırla">↺</button><span class="ip" role="tooltip"><b>Sohbeti sıfırla</b>Mei bu sohbette konuşulanları unutur ve sıfırdan başlar. Mağaza hesabınız ve siparişleriniz etkilenmez.</span></span><button type="button" class="kp" aria-label="Kapat" id="x">×</button></div>' +
    '<div class="t"><button class="on" id="t1">Sohbet</button><button id="t2">Ürün ara</button><button id="t3">İndirimli</button></div>' +
    '<div class="fl" id="fl"><button class="ch" id="fi">İndirimli</button><select id="fm" aria-label="Marka"><option value="">Marka</option></select><select id="fo" aria-label="Sırala"><option value="">Önerilen</option><option value="fiyat_artan">Fiyat: artan</option><option value="fiyat_azalan">Fiyat: azalan</option><option value="indirim">En çok indirimli</option></select></div>' +
    '<div class="m" id="m"></div><div class="m" id="ar" style="display:none"></div>' +
    '<div class="al" id="al"><button type="button" id="ak">✒️ 45 sn\'de sana uygun dolma kalemi bul</button></div><form id="f"><input id="i" placeholder="Bir şey sorun…" autocomplete="off" maxlength="300"><button>Gönder</button></form></div>' +
    '<button class="fab" id="fb" aria-label="Mei ile konuş">Mei</button></div>';
  var $ = function (id) { return kok.getElementById(id); };
  var M = $('m'), AR = $('ar'), I = $('i'), DK = kok.querySelector('.d'), mod = 'sohbet';

  function ekle(c, x, hedef) { var d = D.createElement('div'); d.className = 's ' + c; d.innerHTML = esc(x).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); (hedef || M).appendChild(d); (hedef || M).scrollTop = 1e9; return d; }
  var VAR = {};                                                   // ürün id -> {vid, tek, basit, baslik, sec:[{ad, vid, stok}]}
  function detay(id) {
    if (VAR[id]) return Promise.resolve(VAR[id]);
    return new Promise(function (res) {
      if (!(W.ticimaxApi && W.ticimaxApi.product && W.ticimaxApi.product.getProductDetail)) return res(null);
      W.ticimaxApi.product.getProductDetail({ ProductId: +id }, function (r) {
        var m = r && r.detailModel; if (!m) return res(null);
        var vd = m.productVariantData, l = vd ? (Array.isArray(vd) ? vd : Object.keys(vd).map(function (x) { return vd[x]; })) : [];
        var tip = {}; l.forEach(function (x) { tip[x.tipID] = 1; });
        res(VAR[id] = { vid: +m.mainVariantId || +id, tek: !l.length, basit: Object.keys(tip).length === 1, baslik: l.length ? temiz(l[0].ekSecenekTipiTanim, 40) : '',
          sec: l.filter(function (x) { return x.aktif !== false && x.urunAktif !== false; }).sort(function (x, y) { return x.sira - y.sira; }).map(function (x) { return { ad: temiz(x.tanim, 40), vid: +x.urunID, stok: x.stokAdedi > 0 }; }) });
      });
    });
  }
  function girisGerek(b, y) { b.textContent = y || 'Önce üye girişi yapın'; setTimeout(function () { b.disabled = false; }, 2500); }
  function sepetYaz(liste, bitti) {
    W.ticimaxApi.cart.addToCartProducts({ CartProducts: liste.map(function (x) { return { AsortiUrunKartId: 0, KampanyaId: 0, UrunKartId: +x.id, UrunId: x.vid, BagliUrunId: 0, Adet: 1, UrunNot: '', FormId: '' }; }), IsIntegral: false }, function (r) {
      if (!r || r.isError) return bitti(false);
      try { if (W.cart) { W.cart.clearCache && W.cart.clearCache(); W.cart.get.model.cart = r.cart; W.cart.render && W.cart.render.all && W.cart.render.all(); } } catch (e) {}
      bitti(true);
    });
  }
  function sepeteGit(kutu) {
    if (kutu.querySelector('.sg2')) return;
    var a = D.createElement('a'); a.className = 'sg2'; a.href = '/sepetim'; a.textContent = 'Sepete git →'; kutu.querySelector('.i').appendChild(a);
  }
  function sepeteEkle(k, b, hedef) {
    if (!(W.ticimaxApi && W.ticimaxApi.cart && W.ticimaxApi.cart.addToCartProducts)) { W.open(k.url, '_blank'); return; }
    var kutu = b.closest('.k'); b.disabled = true; b.textContent = 'Ekleniyor…';
    function koy(vid, ad, hata) {
      sepetYaz([{ id: k.id, vid: vid }], function (ok) {
        if (!ok) return hata();
        var vs = kutu.querySelector('.vs'); if (vs) vs.remove();
        b.textContent = '✓ Sepette' + (ad ? ' · ' + ad : ''); b.classList.remove('sp'); sepeteGit(kutu); olay('sepete', k.id); yaninaGoster(k, hedef || M);
      });
    }
    detay(k.id).then(function (v) {
      if (v && v.tek) return koy(v.vid, '', function () { b.disabled = false; b.textContent = 'Olmadı, ürün sayfasından deneyin'; });
      if (!v || !v.basit || !v.sec.length) { b.disabled = false; b.textContent = 'Seçenek seçin →'; W.open(k.url, '_blank'); return; }   // iki ayrı seçenek türü: ürün sayfası
      secenekAc(kutu, b, v, koy);
    });
  }
  /* uç/renk gibi seçeneği olan ürün: sohbetten çıkmadan kartın içinde seçtir */
  function secenekAc(kutu, b, v, koy) {
    if (kutu.querySelector('.vs')) return;
    if (!v.sec.some(function (x) { return x.stok; })) { b.textContent = 'Seçenekler tükendi'; return; }
    b.textContent = 'Aşağıdan seçin ↓';
    var vs = D.createElement('div'); vs.className = 'vs';
    var bas = D.createElement('div'); bas.textContent = (v.baslik || 'Seçenek') + ' seçin:'; vs.appendChild(bas);
    function kilitle(x) { [].forEach.call(vs.querySelectorAll('button'), function (e) { e.disabled = x || e.getAttribute('data-yok') === '1'; }); }
    v.sec.forEach(function (o) {
      var c = D.createElement('button'); c.type = 'button'; c.textContent = o.ad + (o.stok ? '' : ' (tükendi)');
      if (!o.stok) { c.disabled = true; c.setAttribute('data-yok', '1'); }
      c.onclick = function () {
        kilitle(true); bas.textContent = o.ad + ' ekleniyor…';
        koy(o.vid, o.ad, function () { kilitle(false); bas.textContent = 'Eklenemedi, tekrar deneyin ya da ürün sayfasından ekleyin.'; });
      };
      vs.appendChild(c);
    });
    kutu.querySelector('.i').appendChild(vs); vs.scrollIntoView({ block: 'nearest' });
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
    var n = nesil;
    fetch(A.api + '/api/yanina?id=' + encodeURIComponent(k.id), { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      var l = (r.sonuc || []).slice(0, 2); if (!l.length || n !== nesil) return;
      ekle('a', 'Yanına önerilir 👇'.replace(' 👇', ''), hedef);
      l.forEach(function (x) { ekle('a', x.neden, hedef); kart(x, hedef); });
      if (hedef !== M) hedef.lastChild.scrollIntoView({ block: 'nearest' });
    }).catch(function () {});
  }
  function benzerGoster(k, hedef, kutu) {
    var n = nesil, b = kutu.querySelector('.bn'); b.disabled = true; b.textContent = 'Aranıyor…';
    fetch(A.api + '/api/benzer?id=' + encodeURIComponent(k.id), { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      if (n !== nesil) return;
      b.disabled = false; b.textContent = 'Benzer';
      if (!r.sonuc || !r.sonuc.length) { ekle('a', 'Bu ürüne benzer stoklu ürün bulamadım.', hedef); return; }
      var ilk = ekle('a', '“' + k.ad.slice(0, 60) + '” için benzerler:', hedef); r.sonuc.forEach(function (x) { kart(x, hedef); }); if (hedef !== M) ilk.scrollIntoView({ block: 'start' });
    }).catch(function () { b.disabled = false; b.textContent = 'Benzer'; });
  }
  /* "Detay": ürün açıklaması sitenin kendi verisinden; HTML etkisiz belgede ayrıştırılır, ekrana yalnız düz metin yazılır */
  function aciklamaSatirlari(html, ad) {
    var doc = new DOMParser().parseFromString(String(html || '').replace(/<br\s*\/?>/gi, '\n'), 'text/html');
    [].forEach.call(doc.querySelectorAll('script,style,noscript'), function (e) { e.remove(); });
    var SEC = 'p,li,h1,h2,h3,h4,h5,tr', l = [];
    var duz = function (s) { return s.replace(/\s+/g, ' ').trim(); };
    [].forEach.call(doc.body.querySelectorAll(SEC), function (e) {
      if (e.parentElement.closest(SEC)) return;
      var t = e.tagName === 'TR' ? [].map.call(e.children, function (h) { return duz(h.textContent); }).filter(Boolean).join(': ') : duz(e.textContent);
      if (t) l.push({ t: (e.tagName === 'LI' ? '• ' : '') + t, b: /^H/.test(e.tagName) });
    });
    if (!l.length) l = doc.body.textContent.split('\n').map(duz).filter(Boolean).map(function (t) { return { t: t }; });
    if (l.length && duz(l[0].t).toLocaleLowerCase('tr') === duz(ad).toLocaleLowerCase('tr')) l.shift();      // kırmızı bant: ürün adı tekrarı
    return l;
  }
  function detayGoster(k, b, d) {
    var p = d.querySelector('.dt');
    if (p) { p.remove(); b.classList.remove('on'); return; }
    if (!(W.ticimaxApi && W.ticimaxApi.product && W.ticimaxApi.product.getProductDetail)) { W.open(k.url, '_blank'); return; }
    var n = nesil; b.disabled = true; b.textContent = '…';
    W.ticimaxApi.product.getProductDetail({ ProductId: +k.id }, function (r) {
      b.disabled = false; b.textContent = 'Detay'; if (n !== nesil) return;
      var ac = r && r.detail && r.detail.base && r.detail.base.properties && r.detail.base.properties.description;
      var l = aciklamaSatirlari(ac, k.ad);
      p = D.createElement('div'); p.className = 'dt';
      (l.length ? l : [{ t: r && r.detail ? 'Bu ürün için açıklama henüz eklenmemiş.' : 'Açıklama şu an getirilemedi.' }]).forEach(function (x) { var e = D.createElement('p'); e.textContent = x.t; if (x.b) e.className = 'bk2'; p.appendChild(e); });
      var a = D.createElement('a'); a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Ürün sayfasını aç →'; p.appendChild(a);
      d.appendChild(p); b.classList.add('on'); olay('detay', k.id); d.scrollIntoView({ block: 'nearest' });
    });
  }
  function kart(k, hedef) {
    var d = D.createElement('div'); d.className = 'k'; k._el = d;
    var fiyat = k.ind ? '<s>' + tl(k.fiyat) + '</s><span class="f">' + tl(k.ind) + '</span>' : '<span class="f">' + tl(k.fiyat) + '</span>';
    d.innerHTML = '<a href="' + esc(k.url) + '" target="_blank" rel="noopener"><img src="' + esc(k.img || '') + '" alt="" loading="lazy"></a><div class="i"><a class="ad" href="' + esc(k.url) + '" target="_blank" rel="noopener"><b>' + esc(k.ad) + '</b></a>' + fiyat + '<br>' +
      (k.stoklu ? '' : '<span class="y">Şu an stokta yok</span>') + '<div class="bt"></div></div>';
    var bt = d.querySelector('.bt');
    function dugme(cls, txt, fn, ad) { var b = D.createElement('button'); b.className = cls; b.textContent = txt; if (ad) b.setAttribute('aria-label', ad); b.onclick = function () { fn(b); }; bt.appendChild(b); return b; }
    if (k.stoklu) dugme('sp', 'Sepete ekle', function (b) { sepeteEkle(k, b, hedef || M); });
    else dugme('', 'Stoğa girince haber ver', function (b) { haberVer(k.id, b); });
    dugme('fv', '♡', function (b) { favoriEkle(k, b); }, 'Favorilere ekle');
    dugme('dy', 'Detay', function (b) { detayGoster(k, b, d); });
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
        var ok = l.filter(function (x) { return x.v && x.v.tek; }), sec = l.filter(function (x) { return x.v && !x.v.tek && x.v.basit; });
        function secimAc() { sec.forEach(function (x) { var d = x.k._el && x.k._el.querySelector('.bt button.sp:not([disabled])'); if (d) sepeteEkle(x.k, d, M); }); }
        var not = sec.length ? ' (' + sec.length + ' ürün için kartından seçin)' : '';
        if (!ok.length) { b.textContent = sec.length ? 'Yukarıdaki kartlardan seçin' : 'Ürün sayfalarından ekleyin'; secimAc(); return; }
        sepetYaz(ok.map(function (x) { return { id: x.k.id, vid: x.v.vid }; }), function (tamam) {
          if (!tamam) { b.disabled = false; b.textContent = 'Olmadı, kartlardan tek tek deneyin'; return; }
          ok.forEach(function (x) { var d = x.k._el && x.k._el.querySelector('.bt button.sp'); if (d) { d.textContent = '✓ Sepette'; d.disabled = true; d.classList.remove('sp'); } });
          b.textContent = '✓ ' + ok.length + ' ürün sepette' + not; secimAc();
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
    var n = nesil;
    post('/api/sepet', { idler: sp.urunler.map(function (u) { return u.id; }), toplam: sp.toplam }).then(function (r) {
      var l = (r && r.sonuc) || []; if (n !== nesil || (!l.length && !(r && r.kargo_kalan))) return;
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
    var n = nesil;
    fetch(A.api + '/api/anket_soru', { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      if (n !== nesil) return;
      var cevap = {}, i = 0;
      ekle('a', '4 kısa soru, 45 saniye. Sonunda sana uygun kalemleri göstereceğim.');
      (function sor() {
        var q = r.sorular[i];
        if (!q) {
          post('/api/anket', { cevap: cevap }).then(function (s) {
            if (n !== nesil) return;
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
    [].forEach.call(M.querySelectorAll('.df'), function (e) { e.remove(); });
    ekle('u', x); var bek = ekle('a', '…'), n = nesil;
    try {
      var ozet = await uyeOzeti();
      if (n !== nesil) return;
      var r = await post('/api/sor', { oid: oid, mesaj: x, uye_ozeti: ozet, sepet: sepetOku().urunler.map(function (u) { return { ad: u.ad, adet: u.adet }; }), demo_uye: A.demo && D.getElementById('u') ? D.getElementById('u').checked : false });
      if (n !== nesil) return;
      oid = r.oid; try { W.sessionStorage.setItem('mei-oid', oid); } catch (e) {}
      bek.remove(); ekle('a', r.cevap); (r.kartlar || []).forEach(function (k) { kart(k); }); topluEkle(r.kartlar || []); if (r.daha) dahaDugmesi(); butceCip(r);
    } catch (e) { if (n !== nesil) return; bek.remove(); ekle('a', 'Şu an bağlanamıyorum, biraz sonra tekrar dener misiniz? Acil durumda: 0530 741 80 18 (hafta içi 08:00-18:30).'); }
  }
  function dahaDugmesi() {
    var b = D.createElement('button'); b.type = 'button'; b.className = 'dh df'; b.textContent = 'Daha fazla ürün göster';
    b.onclick = function () {
      var n = nesil; b.disabled = true; b.textContent = 'Getiriliyor…';
      post('/api/daha', { oid: oid }).then(function (r) {
        if (n !== nesil || !b.parentNode) return;
        var l = r.sonuc; b.remove();
        if (!l) { ekle('a', 'Şu an getiremedim; ne aradığınızı tekrar yazar mısınız?'); return; }
        if (!l.length) { ekle('a', 'Bu aramada gösterebileceğim başka ürün kalmadı.'); return; }
        var ust = M.scrollHeight;
        l.forEach(function (k) { kart(k); }); topluEkle(l); if (r.daha) dahaDugmesi();
        M.scrollTop = ust - 40;                                   // yeni gelenlerin başından göster
      }).catch(function () { if (n !== nesil) return; b.disabled = false; b.textContent = 'Daha fazla ürün göster'; });
    };
    M.appendChild(b); M.scrollTop = 1e9;
  }
  var zaman = null, S = { stoklu: true, ind: false, marka: '', sirala: '', min: '', max: '' };
  var POP = ['kaküno', 'hobonichi', 'uniball', 'esterbrook', 'blackwing', 'leuchtturm'];
  var FIYAT = [['500 TL altı', '', 500], ['500–1.000 TL', 500, 1000], ['1.000–2.000 TL', 1000, 2000], ['2.000 TL üzeri', 2000, '']];
  function sor(q, atla, tukenen) {
    var p = 'q=' + encodeURIComponent(q.trim()) + '&stoklu=' + (S.stoklu ? 1 : 0) + '&indirimli=' + (S.ind ? 1 : 0) + '&marka=' + encodeURIComponent(S.marka) + '&sirala=' + S.sirala + '&min=' + S.min + '&max=' + S.max + '&atla=' + (atla || 0) + (tukenen ? '&tukendi=1' : '');
    return fetch(A.api + '/api/ara?' + p, { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); });
  }
  function filtreVar() { return S.ind || S.marka || S.min !== '' || S.max !== ''; }
  var aramaNo = 0;                                                 // geç gelen eski cevap yeni aramaya karışmasın
  function kutuYap(cls) { var d = D.createElement('div'); d.className = cls; return d; }
  function devamDugmesi(yaz, tikla) { var b = D.createElement('button'); b.type = 'button'; b.className = 'dh'; b.textContent = yaz; b.onclick = function () { b.disabled = true; b.textContent = 'Getiriliyor…'; tikla(); }; return b; }
  /* sonuçların altı: "Daha fazla" (belirgin) + yan yana iki soluk düğme */
  function altKur(ft, q, devam) {
    ft.innerHTML = '';
    if (devam) ft.appendChild(devamDugmesi('Daha fazla ürün göster', devam));
    var sira = kutuYap('so'), tk = AR.querySelector('.tk');
    var t = D.createElement('button'); t.type = 'button'; t.textContent = tk && tk.children.length ? 'Stokta olmayanları gizle' : 'Stokta olmayanları da göster';
    t.onclick = function () {
      if (tk.children.length) { tk.innerHTML = ''; t.textContent = 'Stokta olmayanları da göster'; return; }
      t.textContent = 'Getiriliyor…'; tukenenler(q, 0, tk, t);
    };
    sira.appendChild(t);
    if (q.trim()) {
      var l = D.createElement('a'); l.href = '/Arama?kelime=' + encodeURIComponent(q.trim()); l.target = '_blank'; l.rel = 'noopener';
      l.textContent = '«' + q.trim() + '» için sitede ara ↗'; sira.appendChild(l);
    }
    ft.appendChild(sira);
  }
  function tukenenler(q, atla, tk, t) {
    var no = aramaNo;
    sor(q, atla, true).then(function (r) {
      if (no !== aramaNo) return;
      var eski = tk.querySelector('.dh'); if (eski) eski.remove();
      t.textContent = 'Stokta olmayanları gizle';
      if (!atla) {
        var bas = kutuYap('sc'); bas.textContent = r.toplam ? 'Stokta olmayan ' + r.toplam + ' ürün' : 'Bu aramada stokta olmayan ürün yok.'; tk.appendChild(bas);
      }
      r.sonuc.forEach(function (k) { kart(k, tk); });
      if (r.toplam > atla + 8) tk.appendChild(devamDugmesi('Stokta olmayanlardan daha fazla', function () { tukenenler(q, atla + 8, tk, t); }));
      var ilk = tk.children[atla ? tk.children.length - r.sonuc.length - (r.toplam > atla + 8 ? 1 : 0) : 0]; if (ilk) ilk.scrollIntoView({ block: 'nearest' });
    }).catch(function () { if (no === aramaNo) t.textContent = 'Getirilemedi, tekrar deneyin'; });
  }
  function ara(q, atla) {
    atla = atla || 0; if (!atla) { AR.innerHTML = ''; aramaNo++; }
    if (q.trim().length < 2 && !filtreVar()) { bosEkran(); return; }
    var no = aramaNo;
    sor(q, atla).then(function (r) {
      if (no !== aramaNo) return;
      var liste = AR.querySelector('.ls'), ft = AR.querySelector('.ft');
      if (!atla) {
        AR.innerHTML = ''; liste = kutuYap('ls'); ft = kutuYap('ft'); AR.appendChild(liste); AR.appendChild(ft); AR.appendChild(kutuYap('ls tk'));
        if (r.marka_pasif && r.marka_pasif.length) ekle('a', r.marka_pasif[0] + ' markası şu an satışta değil. Benzerlerine bakabilirsiniz.', liste);
        if (r.tukenen && r.tukenen.length) { ekle('a', 'Aradığınız model şu an stokta yok. Stoğa girince haber verebiliriz:', liste); kart(Object.assign({ stoklu: false, ind: null }, r.tukenen[0], { stoklu: false }), liste); }
        if (!r.sonuc.length && !r.alternatif.length && !(r.tukenen && r.tukenen.length)) { var yok = kutuYap('bos'); yok.textContent = 'Stokta sonuç bulamadım. Filtreleri gevşetin ya da Sohbet sekmesinde Mei\'ye sorun.'; liste.appendChild(yok); altKur(ft, q); return; }
        var sy = kutuYap('sc'); sy.textContent = r.toplam + ' ürün'; liste.appendChild(sy);
      }
      r.sonuc.forEach(function (k) { kart(k, liste); });
      if (!atla && r.alternatif.length) { ekle('a', 'Aynı fiyat bandında stoktaki seçenekler:', liste); r.alternatif.forEach(function (k) { kart(Object.assign({ stoklu: true, ind: null }, k), liste); }); }
      altKur(ft, q, r.sonuc.length >= 8 && r.toplam > atla + 8 ? function () { ara(q, atla + 8); } : null);
      if (!atla) AR.scrollTop = 0;
    }).catch(function () { if (no === aramaNo) AR.innerHTML = '<div class="bos">Şu an arama yapılamıyor.</div>'; });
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

  function hosgeldin() {
    ekle('a', 'Merhaba, ben Mei! Ürün bulabilir, hediye önerebilir, siparişinizin kargo durumuna bakabilir, iade ve kampanyalar hakkında yardımcı olabilirim.');
    var ch = D.createElement('div'); ch.className = 'c'; ['Kargom ne zaman gelir?', 'Birine hediye dolma kalem alacağım', 'İndirimde ne var?', 'İade nasıl yapılır'].forEach(function (x) { var b = D.createElement('button'); b.textContent = x; b.onclick = function () { gonder(x); }; ch.appendChild(b); }); M.appendChild(ch);
  }
  hosgeldin(); $('ak').onclick = anketBaslat;
  $('sf').onclick = function () {
    nesil++; oid = null; try { W.sessionStorage.removeItem('mei-oid'); } catch (e) {}
    clearTimeout(zaman); M.innerHTML = ''; AR.innerHTML = ''; S.marka = S.sirala = S.min = S.max = ''; S.ind = false; FM.value = ''; $('fo').value = '';
    sekme('sohbet'); hosgeldin(); M.scrollTop = 0; $('sf').blur(); olay('sifirla');
  };

  /* --- masaüstü: başlıktan taşı, sol üstteki iki çizgiden boyutlandır (çift tık: eski hâli) --- */
  var P = $('p'), pencere = null, masa = W.matchMedia('(min-width:521px) and (pointer:fine)');
  try { pencere = JSON.parse(W.localStorage.getItem('mei-pencere') || 'null'); } catch (e) {}
  function sinirla(v, a, b) { return Math.max(a, Math.min(v, Math.max(a, b))); }
  function yerlestir() {
    DK.classList.toggle('tasi', masa.matches);
    if (!masa.matches || !pencere) { P.style.cssText = ''; return; }
    var gw = D.documentElement.clientWidth, gh = W.innerHeight;
    var en = sinirla(pencere.w, 320, gw - 16), boy = sinirla(pencere.h, 380, gh - 16);
    P.style.cssText = 'position:fixed;right:auto;bottom:auto;width:' + en + 'px;height:' + boy + 'px;left:' + sinirla(pencere.x, 8, gw - en - 8) + 'px;top:' + sinirla(pencere.y, 8, gh - boy - 8) + 'px';
  }
  function surukle(e, boyut) {
    if (!masa.matches || e.button !== 0) return;
    e.preventDefault();
    var r = P.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, hedef = e.currentTarget, id = e.pointerId;
    try { hedef.setPointerCapture(id); } catch (h) {}
    function git(o) {
      var dx = o.clientX - x0, dy = o.clientY - y0;
      if (!dx && !dy) return;
      if (boyut) {                                                 // sağ alt köşe sabit kalır
        var en = sinirla(r.width - dx, 320, r.right - 8), boy = sinirla(r.height - dy, 380, r.bottom - 8);
        pencere = { x: r.right - en, y: r.bottom - boy, w: en, h: boy };
      } else pencere = { x: sinirla(r.left + dx, 8, D.documentElement.clientWidth - r.width - 8), y: sinirla(r.top + dy, 8, W.innerHeight - r.height - 8), w: r.width, h: r.height };
      yerlestir();
    }
    function bitir() {
      hedef.removeEventListener('pointermove', git); hedef.removeEventListener('pointerup', bitir); hedef.removeEventListener('pointercancel', bitir);
      try { if (pencere) W.localStorage.setItem('mei-pencere', JSON.stringify(pencere)); } catch (h) {}
    }
    hedef.addEventListener('pointermove', git); hedef.addEventListener('pointerup', bitir); hedef.addEventListener('pointercancel', bitir);
  }
  $('tt').addEventListener('pointerdown', function (e) { e.stopPropagation(); surukle(e, true); });
  $('bs').addEventListener('pointerdown', function (e) { if (!(e.target.closest && e.target.closest('button'))) surukle(e, false); });
  $('bs').addEventListener('dblclick', function (e) { if (e.target.closest && e.target.closest('button')) return; pencere = null; try { W.localStorage.removeItem('mei-pencere'); } catch (h) {} yerlestir(); });
  W.addEventListener('resize', yerlestir); yerlestir();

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
