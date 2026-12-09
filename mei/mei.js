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
  var css = '*{box-sizing:border-box}:host{all:initial}.d{position:fixed;right:18px;bottom:' + (A.demo ? 18 : A.alt) + 'px;z-index:2147483000;font:14px/1.45 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:#222}' +
    '.fab{width:58px;height:58px;border-radius:50%;border:0;background:' + A.renk + ';color:#fff;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 6px 20px #0004;display:flex;align-items:center;justify-content:center}' +
    '.p{display:none;position:absolute;right:0;bottom:70px;width:384px;height:min(600px,calc(100vh - ' + ((A.demo ? 18 : A.alt) + 96) + 'px));background:#fff;border-radius:16px;box-shadow:0 12px 40px #0004;overflow:hidden;flex-direction:column}' +
    '.d.ac .p{display:flex}.b{background:#1f1a17;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}.b b{font-size:15px}.b small{display:block;opacity:.7;font-size:11px}.b button{margin-left:auto;background:none;border:0;color:#fff;font-size:20px;cursor:pointer}' +
    '.t{display:flex;border-bottom:1px solid #eee}.t button{flex:1;padding:9px;border:0;background:#fff;font:inherit;font-weight:600;color:#777;cursor:pointer;border-bottom:2px solid transparent}.t button.on{color:' + A.renk + ';border-color:' + A.renk + '}' +
    '.m{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:9px;background:#faf8f5}.s{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}' +
    '.a{background:#fff;border:1px solid #e7e1d8;border-bottom-left-radius:4px;align-self:flex-start}.u{background:' + A.renk + ';color:#fff;border-bottom-right-radius:4px;align-self:flex-end}.s a{color:' + A.renk + ';font-weight:600;word-break:break-all}.u a{color:#fff}' +
    '.c{display:flex;gap:6px;flex-wrap:wrap}.c button{border:1px solid #d9d2c7;background:#fff;border-radius:14px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}' +
    '.k{display:flex;gap:10px;background:#fff;border:1px solid #e7e1d8;border-radius:12px;padding:8px;align-self:stretch;position:relative}.k img{width:74px;height:74px;object-fit:contain;background:#f4f1ec;border-radius:8px;flex:none}' +
    '.k .i{font-size:12.5px;line-height:1.35;min-width:0}.k b{display:block;font-size:13px;color:#222;text-decoration:none}.k a.ad{color:#222;text-decoration:none}.k s{color:#999;margin-right:5px}.k .f{color:' + A.renk + ';font-weight:700}.v{color:#2a7a3b;font-size:12px}.y{color:#a33;font-size:12px}' +
    '.h{margin-top:4px;border:1px solid ' + A.renk + ';background:#fff;color:' + A.renk + ';border-radius:12px;padding:3px 9px;font:inherit;font-size:12px;cursor:pointer}.h[disabled]{opacity:.6;cursor:default}' +
    'form{display:flex;gap:8px;padding:10px;border-top:1px solid #eee;background:#fff}input{flex:1;border:1px solid #d9d2c7;border-radius:20px;padding:9px 13px;font:inherit;outline:none}form button{border:0;background:' + A.renk + ';color:#fff;border-radius:20px;padding:0 16px;font:inherit;cursor:pointer}' +
    '.n{font-size:10.5px;color:#999;text-align:center;padding:0 8px 6px;background:#fff}.bos{color:#888;text-align:center;padding:18px 8px}@media(max-width:520px){.d{right:10px;bottom:' + (A.demo ? 10 : 80) + 'px}.p{position:fixed;inset:0;width:auto;height:auto;border-radius:0}}';
  kok.innerHTML = '<style>' + css + '</style><div class="d"><div class="p"><div class="b"><div><b>Mei</b><small>Unmei Kişiye Özel Asistan</small></div><button aria-label="Kapat" id="x">×</button></div>' +
    '<div class="t"><button class="on" id="t1">Sohbet</button><button id="t2">Ürün ara</button></div>' +
    '<div class="m" id="m"></div><div class="m" id="ar" style="display:none"></div>' +
    '<form id="f"><input id="i" placeholder="Bir şey sorun…" autocomplete="off" maxlength="300"><button>Gönder</button></form><div class="n">Mei bir yapay zekâ asistanıdır; hata yapabilir. Önemli konularda müşteri hizmetlerine danışın.</div></div>' +
    '<button class="fab" id="fb" aria-label="Mei ile konuş">Mei</button></div>';
  var $ = function (id) { return kok.getElementById(id); };
  var M = $('m'), AR = $('ar'), I = $('i'), DK = kok.querySelector('.d'), mod = 'sohbet';

  function ekle(c, x, hedef) { var d = D.createElement('div'); d.className = 's ' + c; d.innerHTML = esc(x).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); (hedef || M).appendChild(d); (hedef || M).scrollTop = 1e9; return d; }
  function kart(k, hedef) {
    var d = D.createElement('div'); d.className = 'k';
    var fiyat = k.ind ? '<s>' + tl(k.fiyat) + '</s><span class="f">' + tl(k.ind) + '</span>' : '<span class="f">' + tl(k.fiyat) + '</span>';
    d.innerHTML = '<a href="' + esc(k.url) + '" target="_blank" rel="noopener"><img src="' + esc(k.img || '') + '" alt="" loading="lazy"></a><div class="i"><a class="ad" href="' + esc(k.url) + '" target="_blank" rel="noopener"><b>' + esc(k.ad) + '</b></a>' + fiyat + '<br>' +
      (k.stoklu ? '<span class="v">Stokta</span>' : '<span class="y">Şu an stokta yok</span>') + '</div>';
    if (!k.stoklu) {
      var b = D.createElement('button'); b.className = 'h'; b.textContent = 'Stoğa girince haber ver';
      b.onclick = function () { haberVer(k.id, b); }; d.querySelector('.i').appendChild(b);
    }
    (hedef || M).appendChild(d); (hedef || M).scrollTop = 1e9;
  }
  function haberVer(id, b) {
    var gm = W.globalModel || {};
    if (gm.isAuthenticated !== true) { b.textContent = 'Önce üye girişi yapın'; return; }
    if (!(W.ticimaxApi && W.ticimaxApi.member && W.ticimaxApi.member.saveStockAlert)) { b.textContent = 'Ürün sayfasından açın'; return; }
    b.disabled = true; b.textContent = 'Kaydediliyor…';
    W.ticimaxApi.member.saveStockAlert({ ProductId: +id }, function (r) {
      if (r && r.isError) { b.disabled = false; b.textContent = r.errorCode === 'ERR_AUTH' ? 'Önce üye girişi yapın' : 'Olmadı, ürün sayfasından deneyin'; }
      else { b.textContent = '✓ Haber vereceğiz'; }
    });
  }

  async function gonder(x) {
    x = x.trim(); if (!x) return; I.value = ''; var c = M.querySelector('.c'); if (c) c.remove();
    ekle('u', x); var bek = ekle('a', '…');
    try {
      var ozet = await uyeOzeti();
      var r = await post('/api/sor', { oid: oid, mesaj: x, uye_ozeti: ozet, demo_uye: A.demo && D.getElementById('u') ? D.getElementById('u').checked : false });
      oid = r.oid; try { W.sessionStorage.setItem('mei-oid', oid); } catch (e) {}
      bek.remove(); ekle('a', r.cevap); (r.kartlar || []).forEach(function (k) { kart(k); });
    } catch (e) { bek.remove(); ekle('a', 'Şu an bağlanamıyorum, biraz sonra tekrar dener misiniz? Acil durumda: 0530 741 80 18 (hafta içi 08:00-18:30).'); }
  }
  var zaman = null;
  function ara(q) {
    AR.innerHTML = ''; if (q.trim().length < 2) { AR.innerHTML = '<div class="bos">Marka, model ya da ürün adı yazın. Yazım hatası olsa da bulurum.</div>'; return; }
    fetch(A.api + '/api/ara?q=' + encodeURIComponent(q.trim()), { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { return r.json(); }).then(function (r) {
      AR.innerHTML = '';
      if (r.marka_pasif && r.marka_pasif.length) ekle('a', r.marka_pasif[0] + ' markası şu an satışta değil. Benzerlerine bakabilirsiniz.', AR);
      if (!r.sonuc.length && !r.alternatif.length) { AR.innerHTML += '<div class="bos">Sonuç bulamadım. Sohbet sekmesinde Mei\'ye sorabilirsiniz.</div>'; return; }
      r.sonuc.forEach(function (k) { kart(k, AR); });
      if (r.alternatif.length) { ekle('a', 'Stoktaki benzerleri:', AR); r.alternatif.forEach(function (k) { kart(Object.assign({ stoklu: true, ind: null }, k), AR); }); }
      AR.scrollTop = 0;
    }).catch(function () { AR.innerHTML = '<div class="bos">Şu an arama yapılamıyor.</div>'; });
  }
  function sekme(m) { mod = m; $('t1').className = m === 'sohbet' ? 'on' : ''; $('t2').className = m === 'ara' ? 'on' : ''; M.style.display = m === 'sohbet' ? 'flex' : 'none'; AR.style.display = m === 'ara' ? 'flex' : 'none'; I.placeholder = m === 'sohbet' ? 'Bir şey sorun…' : 'Ürün ara…'; I.value = ''; if (m === 'ara') ara(''); I.focus(); }
  $('t1').onclick = function () { sekme('sohbet'); }; $('t2').onclick = function () { sekme('ara'); };
  $('f').onsubmit = function (e) { e.preventDefault(); if (mod === 'sohbet') gonder(I.value); else ara(I.value); };
  I.oninput = function () { if (mod === 'ara') { clearTimeout(zaman); zaman = setTimeout(function () { ara(I.value); }, 260); } };
  $('fb').onclick = function () { DK.classList.toggle('ac'); if (DK.classList.contains('ac')) I.focus(); }; $('x').onclick = function () { DK.classList.remove('ac'); };

  ekle('a', 'Merhaba, ben Mei! Ürün arayabilir, siparişinizin kargo durumuna bakabilir, iade ve kampanyalar hakkında yardımcı olabilirim.');
  var ch = D.createElement('div'); ch.className = 'c'; ['Kargom ne zaman gelir?', 'Yeni gelen mürekkepler', '1500 TL altı dolma kalem', 'İade nasıl yapılır'].forEach(function (x) { var b = D.createElement('button'); b.textContent = x; b.onclick = function () { gonder(x); }; ch.appendChild(b); }); M.appendChild(ch);

  /* Sana Özel ekranına 'Mei'ye sor' bağlantısı: Sana Özel'in kendi koduna dokunmadan, kapsayıcısının ÜSTÜNE eklenir */
  W.MeiAc = function () { DK.classList.add('ac'); I.focus(); };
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
  fetch(A.api + '/api/saglik', { headers: { 'ngrok-skip-browser-warning': '1' } }).then(function (r) { if (r.ok) { D.body.appendChild(host); sanaOzelBaglan(); } }).catch(function () { /* sessiz */ });
})(window, document);
