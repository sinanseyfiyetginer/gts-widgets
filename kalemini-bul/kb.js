/* Unmei "Kalemini Bul" v2 — filtre girişine bağlı DEĞİL; ürün özelliklerini veri.json'dan (ürün açıklamasından çıkarılmış) okur.
   Yalnız okur: sepete/siparişe/izlemeye dokunmaz. Veri yoksa/bozuksa sayfada "kategoriye git" yedeği gösterir. */
(function () {
  'use strict';
  var AYAR = window.KB2_AYAR || {};
  var CDN = 'https://cdn.jsdelivr.net/gh/sinanseyfiyetginer/gts-widgets@';
  function gun(n) { /* İstanbul saatiyle n gün önceki tarih: YYYY-AA-GG (jsDelivr @main önbelleği bayat kaldığı için günlük değişmez etiket) */
    var d = new Date(Date.now() + 3 * 3600 * 1000 - n * 86400000), p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
  }
  var ADRESLER = AYAR.veri ? [AYAR.veri] : [0, 1, 2, 3].map(function (n) { return CDN + 'kbgece-' + gun(n) + '/kalemini-bul/veri.json'; }).concat([CDN + 'main/kalemini-bul/veri.json']);
  var SITE = 'https://www.unmeiprojects.com.tr';
  var IMG = 'https://static.ticimax.cloud/54336/uploads/images/';
  var KOK = document.getElementById('kb2-kok');
  if (!KOK) return;

  var SORULAR = [
    { k: 'tarz', s: 'Dolma Kalemin Tarzı Nasıl Olsun?', c: [
      { t: 'Modern', v: 'modern', i: 'modernn.jpg' }, { t: 'Klasik', v: 'klasik', i: 'klasik..jpg' }] },
    { k: 'amac', s: 'Dolma Kalemi Kullanma Amacınız Ağırlıklı Hangisidir?', c: [
      { t: 'Günlük Kullanım', v: 'gunluk', i: 'gu-nlu-k-..jpg' }, { t: 'Kaligrafi & Çizim', v: 'kaligrafi', i: 'karegrafi..jpg' },
      { t: 'Karışık Kullanım', v: 'karisik', i: 'kar-s-g-k..jpg' }] },
    { k: 'dolum', s: 'Dolma Kaleminizin Dolum Mekanizması Nasıl Olsun İstersiniz?', c: [
      { t: 'Kartuşla Kullanılanlar', v: 'kartus', i: 'kartusla.jpg' },
      { t: 'Hem Kartuş Hem Pistonla Çalışanlar', v: 'hem', i: 'hem-kartuslu-hem-pistonla.jpg' },
      { t: 'Kendinden Piston Mekanizmasına Sahip', v: 'piston', i: 'kendinen-pistonlular...jpg' },
      { t: 'Farketmez', v: '*', i: 'dolum-mekanizmasi.jpg' }] },
    { k: 'uc', s: 'Dolma Kalem Ucu Nasıl Olsun?', c: [
      { t: 'Paslanmaz Çelik', v: 'celik', i: 'paslanmaz-celik.jpg' }, { t: 'Altın Kaplama', v: 'altin_kaplama', i: 'alt-n-kaplamaa.jpg' },
      { t: 'Altın', v: 'altin', i: 'alt-n.jpg' }, { t: 'Farketmez', v: '*', i: 'dolma-kalem-ucu-nasil-olsun.jpg' }] },
    { k: 'kal', s: 'Yazım İnceliği Nasıl Olsun?', c: [
      { t: 'Çok ince (EF)', v: 'EF', i: '3.jpg' }, { t: 'İnce (F)', v: 'F', i: '4.jpg' }, { t: 'Orta (M)', v: 'M', i: '5.jpg' },
      { t: 'Kalın (B)', v: 'B', i: '6.jpg' }, { t: 'Çok Kalın (Stub)', v: 'Stub', i: 'bb-revize.jpg' },
      { t: 'Kaligrafi Uçları', v: 'Kaligrafi', i: 'a-ob.jpg' }, { t: 'Farketmez', v: '*', i: 'ef-obb.jpg' }] }
  ];
  var BANNER = IMG + '468-x-468-piksel-dolma-kalemini-bul-.jpg';

  var CSS = [
    '#kb2-kok{--kb2-k:#d61627;font-family:inherit;color:#222}',
    '#kb2-kok *{box-sizing:border-box}',
    '#kb2-kok{scroll-margin-top:190px;padding-bottom:30px}',
    '#kb2-kok .kb2-sar{display:flex;flex-wrap:wrap;align-items:flex-start;gap:24px}',
    '#kb2-kok .kb2-soru{flex:0 0 calc(50% - 12px);max-width:calc(50% - 12px)}',
    '#kb2-kok .kb2-afis{flex:0 0 calc(50% - 12px);max-width:calc(50% - 12px)}',
    '#kb2-kok .kb2-afis img{width:100%;height:auto;max-height:420px;object-fit:contain;display:block}',
    '#kb2-kok h3.kb2-b{font-size:24px;font-weight:600;margin:0 0 24px;text-align:left;display:flex;align-items:baseline;gap:6px;line-height:1.25}',
    '#kb2-kok h3.kb2-b span{font-size:20px;color:var(--kb2-k)}',
    '#kb2-kok .kb2-sec{display:flex;flex-wrap:wrap;margin:0 -6px}',
    '#kb2-kok .kb2-sec .kb2-kap{flex:0 0 33.3333%;max-width:33.3333%;padding:0 6px;margin-bottom:12px}',
    '#kb2-kok .kb2-dugme{width:100%;background:transparent;border:1px solid #f0f0f0;border-radius:10px;padding:20px;cursor:pointer;text-align:center;font-size:14px;transition:all .2s ease;font-family:inherit;line-height:1.3}',
    '#kb2-kok .kb2-dugme:hover,#kb2-kok .kb2-dugme:focus-visible{border-color:var(--kb2-k);outline:0}',
    '#kb2-kok .kb2-dugme img{width:100%;aspect-ratio:1;object-fit:contain;margin-bottom:8px;max-height:160px;display:block}',
    '#kb2-kok .kb2-dugme span{color:var(--kb2-k);display:block}',
    '#kb2-kok .kb2-alt{display:flex;gap:12px;flex-wrap:wrap;margin-top:8px}',
    '#kb2-kok .kb2-ikinci{padding:10px 20px;color:#000;font-size:16px;border:1px solid #f0f0f0;border-radius:10px;cursor:pointer;background:transparent;font-family:inherit}',
    '#kb2-kok .kb2-ikinci:hover{border-color:var(--kb2-k)}',
    '#kb2-kok .kb2-bas{padding:10px 22px;background:var(--kb2-k);color:#fff;font-size:15px;font-weight:600;border:1px solid var(--kb2-k);border-radius:999px;cursor:pointer;font-family:inherit;line-height:1.2;display:inline-flex;align-items:center;gap:8px;transition:background .2s,color .2s}',
    '#kb2-kok .kb2-bas:hover,#kb2-kok .kb2-bas:focus-visible{background:#fff;color:var(--kb2-k);outline:0}',
    '#kb2-kok .kb2-ust{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:6px}',
    '#kb2-kok .kb2-ust h3.kb2-b{margin:0}',
    '#kb2-kok .kb2-ozet{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 22px}',
    '#kb2-kok .kb2-cip{border:1px solid #e3e3e3;border-radius:999px;padding:6px 14px;font-size:13px;background:#fff;cursor:pointer;font-family:inherit;color:#222}',
    '#kb2-kok .kb2-cip:hover{border-color:var(--kb2-k);color:var(--kb2-k)}',
    '#kb2-kok .kb2-alt-baslik{font-size:18px;font-weight:600;margin:28px 0 6px;text-align:left}',
    '#kb2-kok .kb2-not{font-size:13px;color:#666;margin:0 0 14px;text-align:left}',
    '#kb2-kok .kb2-izgara{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}',
    '#kb2-kok .kb2-kart{display:flex;flex-direction:column;border:1px solid #f0f0f0;border-radius:10px;padding:12px;text-decoration:none;color:inherit;background:#fff;transition:border-color .2s}',
    '#kb2-kok .kb2-kart:hover{border-color:var(--kb2-k)}',
    '#kb2-kok .kb2-kart .kb2-r{aspect-ratio:1;display:flex;align-items:center;justify-content:center;margin-bottom:10px;background:#fff}',
    '#kb2-kok .kb2-kart img{max-width:100%;max-height:100%;object-fit:contain}',
    '#kb2-kok .kb2-marka{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#777;margin-bottom:4px}',
    '#kb2-kok .kb2-ad{font-size:14px;line-height:1.35;margin-bottom:8px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
    '#kb2-kok .kb2-fiyat{margin-top:auto;font-size:16px;font-weight:600}',
    '#kb2-kok .kb2-fiyat s{font-weight:400;color:#888;font-size:13px;margin-right:6px}',
    '#kb2-kok .kb2-etiket{font-size:12px;color:#9a6b00;margin-top:6px}',
    '#kb2-kok .kb2-uclar{font-size:12px;color:#666;margin-top:4px}',
    '#kb2-kok .kb2-tukendi{font-size:12px;color:#777;margin-top:6px}',
    '#kb2-kok .kb2-bos{padding:22px;border:1px dashed #ddd;border-radius:10px;text-align:center;color:#555}',
    '#kb2-kok .kb2-bos a{color:var(--kb2-k)}',
    '@media (max-width:1041px){#kb2-kok .kb2-soru{flex:0 0 calc(55% - 12px);max-width:calc(55% - 12px)}#kb2-kok .kb2-afis{flex:0 0 calc(45% - 12px);max-width:calc(45% - 12px)}#kb2-kok .kb2-sec .kb2-kap{flex:0 0 50%;max-width:50%}#kb2-kok .kb2-izgara{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '@media (max-width:767px){#kb2-kok .kb2-soru,#kb2-kok .kb2-afis{flex:0 0 100%;max-width:100%}#kb2-kok .kb2-afis{order:1}#kb2-kok .kb2-afis img{max-height:300px}#kb2-kok .kb2-soru{order:2}#kb2-kok h3.kb2-b{font-size:20px;margin-bottom:16px}#kb2-kok h3.kb2-b span{font-size:17px}#kb2-kok .kb2-dugme{font-size:13px;padding:14px}#kb2-kok .kb2-izgara{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}',
    '@media (max-width:767px){#kb2-kok{scroll-margin-top:120px;padding-bottom:16px}#kb2-kok .kb2-sar{gap:8px}#kb2-kok .kb2-sar:not(.kb2-ilk) .kb2-afis{display:none}#kb2-kok .kb2-ilk .kb2-afis img{width:min(100%,300px);height:auto;max-height:none;margin:0 auto}#kb2-kok h3.kb2-b{font-size:18px;margin-bottom:10px}#kb2-kok h3.kb2-b span{font-size:16px}#kb2-kok .kb2-sec{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0}#kb2-kok .kb2-sec .kb2-kap{max-width:none;padding:0;margin:0}#kb2-kok .kb2-dugme{height:100%;display:flex;align-items:center;gap:8px;text-align:left;padding:6px 8px;font-size:13px;border-radius:10px}#kb2-kok .kb2-dugme img{width:48px;height:48px;flex:0 0 48px;aspect-ratio:auto;margin:0;max-height:none}#kb2-kok .kb2-dugme span{flex:1 1 auto;min-width:0;line-height:1.2}#kb2-kok .kb2-alt{margin-top:10px}}'
  ].join('');

  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var KALEMLER = null, adim = 0, cev = {};

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tl(n) { return (Math.round(n * 100) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'; }
  function has(a, x) { return a && a.indexOf(x) > -1; }
  function bil(a) { return !a || !a.length || a[0] === 'belirsiz'; }

  /* Her özellik için: 2 = kesin uyar, 1 = bilinmiyor/yakın (elenmez), 0 = uymuyor. */
  var KURAL = {
    tarz: function (p, v) { if (bil(p.t)) return 1; return has(p.t, v) ? 2 : 0; },
    amac: function (p, v) {
      if (bil(p.p)) return 1;
      if (v === 'karisik') return 2;                       /* karışık = özel bir kısıt koymuyor */
      if (has(p.p, v)) return 2;
      if (has(p.p, 'karisik')) return 2;
      if (v === 'gunluk') return has(p.p, 'kaligrafi') ? 1 : 0;
      return 0;                                            /* kaligrafi isteyene yalnız günlük kalem */
    },
    dolum: function (p, v) {
      if (bil(p.o)) return 1;
      var k = has(p.o, 'kartus'), c = has(p.o, 'konvertor'), pd = has(p.o, 'piston_dahili');
      if (v === 'kartus') return k ? 2 : 0;
      if (v === 'hem') return (k && (c || pd)) ? 2 : 0;
      if (v === 'piston') return pd ? 2 : 0;
      return 2;
    },
    uc: function (p, v) { if (bil(p.c)) return 1; return has(p.c, v) ? 2 : 0; },
    kal: function (p, v) { if (bil(p.w)) return 1; if (v === 'Kaligrafi') return (has(p.w, 'Kaligrafi') || has(p.w, 'Stub')) ? 2 : 0; return has(p.w, v) ? 2 : 0; }
  };
  var SORU_ADI = { tarz: 'tarz', amac: 'kullanım amacı', dolum: 'dolum', uc: 'uç malzemesi', kal: 'uç inceliği' };

  /* Seçilen uç kalınlığında varyant varsa stok o varyanta göre; yoksa kalemin toplam stoğuna göre. */
  function stoklu(p) {
    var v = cev.kal;
    if (v && v !== '*' && p.ws) return v === 'Kaligrafi' ? (has(p.ws, 'Kaligrafi') || has(p.ws, 'Stub')) : has(p.ws, v);
    return p.s > 0;
  }
  function degerlendir() {
    var tam = [], olasi = [], yakin = [];
    KALEMLER.forEach(function (p) {
      var eksik = 0, bilinmeyen = [], uymayan = [];
      SORULAR.forEach(function (q) {
        var v = cev[q.k]; if (!v || v === '*') return;
        var r = KURAL[q.k](p, v);
        if (r === 0) uymayan.push(q.k); else if (r === 1) bilinmeyen.push(q.k);
      });
      var ex = 0;
      ['tarz:t', 'amac:p', 'uc:c', 'kal:w'].forEach(function (z) { var kk = z.split(':'), v = cev[kk[0]]; if (v && v !== '*' && (has(p[kk[1]], v) || (v === 'Kaligrafi' && has(p.w, 'Stub')))) ex++; });
      var o = { p: p, bil: bilinmeyen, uy: uymayan, ex: ex };
      if (uymayan.length === 0 && bilinmeyen.length === 0) tam.push(o);
      else if (uymayan.length === 0) olasi.push(o);
      else if (uymayan.length === 1) yakin.push(o);
    });
    function sirala(a) {
      a.sort(function (x, y) {
        var sx = stoklu(x.p) ? 0 : 1, sy = stoklu(y.p) ? 0 : 1; if (sx !== sy) return sx - sy;
        if (x.bil.length !== y.bil.length) return x.bil.length - y.bil.length;
        if (x.ex !== y.ex) return y.ex - x.ex;
        return (x.p.f || 0) - (y.p.f || 0);
      }); return a;
    }
    return { tam: sirala(tam), olasi: sirala(olasi), yakin: sirala(yakin) };
  }

  function kart(o, notlu) {
    var p = o.p, a = el('a', 'kb2-kart'); a.href = SITE + p.u;
    var r = el('div', 'kb2-r'); if (p.g) { var im = el('img'); im.src = p.g; im.alt = p.a; im.loading = 'lazy'; r.appendChild(im); } a.appendChild(r);
    a.appendChild(el('div', 'kb2-marka', esc(p.m))); a.appendChild(el('div', 'kb2-ad', esc(p.a)));
    var f = p.d && p.d < p.f ? '<s>' + tl(p.f) + '</s>' + tl(p.d) : tl(p.f);
    a.appendChild(el('div', 'kb2-fiyat', f));
    if (p.w && p.w[0] !== 'belirsiz' && p.ws) {
      var sec = p.w.map(function (k) { return has(p.ws, k) ? k : k + ' (yok)'; }).join(' · ');
      a.appendChild(el('div', 'kb2-uclar', 'Uç: ' + esc(sec)));
    }
    if (!stoklu(p)) a.appendChild(el('div', 'kb2-tukendi', 'Şu an stokta yok'));
    if (notlu) {
      var n = [];
      o.bil.forEach(function (k) { n.push(SORU_ADI[k]); }); o.uy.forEach(function (k) { n.push(SORU_ADI[k]); });
      if (o.uy.length) a.appendChild(el('div', 'kb2-etiket', 'Farklı: ' + o.uy.map(function (k) { return SORU_ADI[k]; }).join(', ')));
      else if (o.bil.length) a.appendChild(el('div', 'kb2-etiket', 'Ürün sayfasında kontrol edin: ' + o.bil.map(function (k) { return SORU_ADI[k]; }).join(', ')));
    }
    return a;
  }

  function bolum(baslik, not, liste, notlu, limit) {
    var d = el('div'); d.appendChild(el('div', 'kb2-alt-baslik', esc(baslik)));
    if (not) d.appendChild(el('p', 'kb2-not', esc(not)));
    var g = el('div', 'kb2-izgara'); liste.slice(0, limit).forEach(function (o) { g.appendChild(kart(o, notlu)); });
    d.appendChild(g); return d;
  }

  function secimMetni(q) {
    var v = cev[q.k], c = q.c.filter(function (x) { return x.v === v; })[0]; return c ? c.t : '';
  }

  function sonuc() {
    KOK.innerHTML = '';
    var s = degerlendir();
    var tamS = s.tam.filter(function (o) { return stoklu(o.p); });
    var ust = el('div', 'kb2-ust');
    var toplam = tamS.length + s.olasi.filter(function (o) { return stoklu(o.p); }).length;
    ust.appendChild(el('h3', 'kb2-b', toplam ? 'Size uygun ' + toplam + ' kalem buldum' : 'Tam uyan stokta kalem çıkmadı'));
    KOK.appendChild(ust);
    var oz = el('div', 'kb2-ozet');
    SORULAR.forEach(function (q, i) {
      var b = el('button', 'kb2-cip', esc(secimMetni(q)) + ' ✎'); b.type = 'button'; b.title = 'Bu soruyu değiştir';
      b.onclick = function () { adim = i; soruGoster(true); }; oz.appendChild(b);
    });
    var bs = el('button', 'kb2-bas', '↺ Baştan başla'); bs.type = 'button'; bs.onclick = function () { cev = {}; adim = 0; soruGoster(); }; oz.appendChild(bs);
    KOK.appendChild(oz);

    var gosterildi = 0;
    var tamStok = s.tam.filter(function (o) { return stoklu(o.p); });
    if (tamStok.length) { KOK.appendChild(bolum('Tam size göre', 'Seçtiklerinizin hepsine uyan, stoktaki kalemler.', tamStok, false, 48)); gosterildi += tamStok.length; }
    var olasiStok = s.olasi.filter(function (o) { return stoklu(o.p); });
    if (olasiStok.length) { KOK.appendChild(bolum('Büyük ihtimalle uyar', 'Seçtiklerinizin hiçbirine ters düşmüyor; bazı bilgileri ürün sayfasında netleştirmek gerekir.', olasiStok, true, 24)); gosterildi += olasiStok.length; }
    if (gosterildi < 6) {
      var yk = s.yakin.filter(function (o) { return stoklu(o.p); });
      if (yk.length) KOK.appendChild(bolum('Bir tercihe uymayan yakın seçenekler', 'Tam eşleşme az olduğu için bir özelliği farklı olan kalemleri de ekledim.', yk, true, 12));
    }
    var tuk = s.tam.concat(s.olasi).filter(function (o) { return !stoklu(o.p); });
    if (tuk.length) KOK.appendChild(bolum('Şu an stokta olmayanlar', 'Seçiminize uyuyor ama tükenmiş; ürün sayfasından stok haberi isteyebilirsiniz.', tuk, false, 8));
    if (!gosterildi && !tuk.length) {
      var b = el('div', 'kb2-bos', 'Bu birleşime uyan kalem bulamadım. Bazı soruları “Farketmez” yaparak yeniden deneyin ya da <a href="/dolma-kalem">tüm dolma kalemlere</a> göz atın.');
      KOK.appendChild(b);
    }
    try { KOK.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }

  function soruGoster(geriGelinen) {
    KOK.innerHTML = '';
    var q = SORULAR[adim];
    var sar = el('div', adim === 0 && !geriGelinen ? 'kb2-sar kb2-ilk' : 'kb2-sar'), sol = el('div', 'kb2-soru'), sag = el('div', 'kb2-afis');
    var h = el('h3', 'kb2-b', '<span>' + (adim + 1) + '/' + SORULAR.length + '</span>' + esc(q.s)); sol.appendChild(h);
    var sec = el('div', 'kb2-sec');
    q.c.forEach(function (c) {
      var k = el('div', 'kb2-kap'), b = el('button', 'kb2-dugme'); b.type = 'button';
      b.innerHTML = '<img src="' + IMG + c.i + '" alt="" loading="lazy"><span>' + esc(c.t) + '</span>';
      b.onclick = function () {
        cev[q.k] = c.v;
        if (geriGelinen) { sonuc(); return; }
        adim++; if (adim < SORULAR.length) soruGoster(); else sonuc();
      };
      k.appendChild(b); sec.appendChild(k);
    });
    sol.appendChild(sec);
    if (adim > 0 || geriGelinen) {
      var alt = el('div', 'kb2-alt');
      if (adim > 0 && !geriGelinen) { var gb = el('button', 'kb2-ikinci', '← Geri'); gb.type = 'button'; gb.onclick = function () { adim--; soruGoster(); }; alt.appendChild(gb); }
      if (geriGelinen) { var sb = el('button', 'kb2-ikinci', 'Sonuçlara dön'); sb.type = 'button'; sb.onclick = sonuc; alt.appendChild(sb); }
      var bb = el('button', 'kb2-bas', '↺ Baştan başla'); bb.type = 'button'; bb.onclick = function () { cev = {}; adim = 0; soruGoster(); }; alt.appendChild(bb);
      sol.appendChild(alt);
    }
    sag.innerHTML = '<img src="' + BANNER + '" alt="Dolma kalemini bul">';
    sar.appendChild(sol); sar.appendChild(sag); KOK.appendChild(sar);
  }

  function yedek(msg) {
    KOK.innerHTML = '<div class="kb2-bos">' + esc(msg) + ' <a href="/dolma-kalem">Dolma kalemlerin tamamına göz atın.</a></div>';
  }

  function basla(i) {
    i = i || 0;
    if (i >= ADRESLER.length) { yedek('Kalem listesi şu an yüklenemedi.'); return; }
    var x = new XMLHttpRequest();
    x.open('GET', ADRESLER[i], true);
    x.onload = function () {
      try {
        var d = JSON.parse(x.responseText);
        if (!d.k || d.k.length < 50) throw new Error('kucuk');
        KALEMLER = d.k; soruGoster();
      } catch (e) { basla(i + 1); }
    };
    x.onerror = function () { basla(i + 1); };
    x.send();
  }
  basla();
})();
