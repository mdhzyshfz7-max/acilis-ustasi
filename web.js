(() => {
  'use strict';

  const YENILIKLER = ["88 açılış, 226 ana ve 674 yan varyant; ana hatlar en az 20 yarım hamle, notlar daha ayrıntılı", "Şah Gambiti en zengin açılış: 11 ana, 37 yan varyant", "Analiz: \"Müthiş (!!)\" yalnız gerçek taş fedasına veriliyor", "Botların gücü ölçümle yazdıkları Elo'ya yaklaştırıldı", "Zoktan 3400 ve Tuzaklı (!?) hamle işareti"];
  const TARIH_ANAHTARI = 'acilis-ustasi-web-hazir-tarihi';
  const DESTEK_ANAHTARI = 'acilis-ustasi-web-destek-goruldu';

  const isci = navigator.serviceWorker;
  const ios = /iPad|iPhone/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  const durum = {
    surum: '',
    hazir: false,
    toplamBayt: 0,
    dosyaSayisi: 0,
    hazirTarihi: 0,
    asama: isci ? 'baslatiliyor' : 'desteklenmiyor',
    destekleniyor: Boolean(isci)
  };
  globalThis.WebSurum = durum;

  const kok = document.createElement('div');
  kok.id = 'web-yukleme-koku';

  const cip = document.createElement('button');
  cip.type = 'button';
  cip.id = 'web-durum-cipi';
  cip.className = 'web-cip';
  cip.setAttribute('aria-haspopup', 'dialog');
  cip.setAttribute('aria-expanded', 'false');

  const cipNokta = document.createElement('span');
  cipNokta.className = 'web-cip-nokta';
  cipNokta.setAttribute('aria-hidden', 'true');

  const cipYazi = document.createElement('span');
  cipYazi.className = 'web-cip-yazi';
  cip.append(cipNokta, document.createTextNode(' '), cipYazi);

  const canli = document.createElement('div');
  canli.id = 'web-canli-bolge';
  canli.className = 'web-sr-only';
  canli.setAttribute('aria-live', 'polite');
  canli.setAttribute('aria-atomic', 'true');

  const arkaplan = document.createElement('div');
  arkaplan.id = 'web-kart-arkaplan';
  arkaplan.className = 'web-arkaplan';
  arkaplan.hidden = true;

  const kart = document.createElement('div');
  kart.id = 'web-kart';
  kart.className = 'web-kart';
  kart.setAttribute('role', 'dialog');
  kart.setAttribute('aria-modal', 'true');
  kart.setAttribute('aria-labelledby', 'web-kart-baslik');
  kart.tabIndex = -1;

  const kartUst = document.createElement('div');
  kartUst.className = 'web-kart-ust';

  const baslikSarici = document.createElement('div');
  baslikSarici.className = 'web-kart-baslik-sarici';

  const rozet = document.createElement('div');
  rozet.id = 'web-kart-rozet';
  rozet.className = 'web-kart-rozet';
  rozet.setAttribute('aria-hidden', 'true');

  const baslik = document.createElement('h2');
  baslik.id = 'web-kart-baslik';
  baslik.className = 'web-kart-baslik';
  baslikSarici.append(rozet, baslik);

  const kapatDugme = document.createElement('button');
  kapatDugme.type = 'button';
  kapatDugme.id = 'web-kapat';
  kapatDugme.className = 'web-kapat';
  kapatDugme.setAttribute('aria-label', 'Kapat');
  kapatDugme.textContent = '×';

  kartUst.append(baslikSarici, kapatDugme);

  const govde = document.createElement('div');
  govde.id = 'web-kart-govde';
  govde.className = 'web-kart-govde';

  kart.append(kartUst, govde);
  arkaplan.append(kart);
  kok.append(cip, canli, arkaplan);
  document.body.append(kok);

  let acik = false;
  let sonOdak = null;
  let kurulumBaslangic = 0;
  let hizOrnekleri = [];
  let ilerleme = { biten: 0, toplam: 0, bayt: 0, toplamBayt: 0, yuzde: 0 };
  let aktifGorunum = '';
  let sonDuyuru = '';
  let kullaniciKapatti = false;
  let ilkKurulum = !isci?.controller;
  let kayit = null;
  let denetci = isci?.controller || null;
  let gosterilenBekleyen = null;
  let bekleyenYenilikler = null;
  let ilerlemeOgeleri = null;
  let yenilemeIstendi = false;
  let sonDenetimZamani = Date.now();
  const DENETIM_ARALIGI_MS = 60 * 1000;
  const PERIYODIK_DENETIM_MS = 30 * 60 * 1000;

  function oge(etiket, sinif, metin) {
    const el = document.createElement(etiket);
    if (sinif) el.className = sinif;
    if (metin !== undefined) el.textContent = metin;
    return el;
  }

  function mbMetin(bayt) {
    return (bayt / 1e6).toLocaleString('tr-TR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    });
  }

  function tarihMetin(ms) {
    if (!ms) return '—';
    return new Date(ms).toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function hazirTarihiAl(surum) {
    const simdi = Date.now();
    try {
      const kayitli = JSON.parse(localStorage.getItem(TARIH_ANAHTARI) || 'null');
      if (kayitli && kayitli.surum === surum && Number.isFinite(kayitli.tarih)) {
        return kayitli.tarih;
      }
      localStorage.setItem(TARIH_ANAHTARI, JSON.stringify({ surum, tarih: simdi }));
    } catch {}
    return simdi;
  }

  function duyur(metin) {
    if (!metin || metin === sonDuyuru) return;
    sonDuyuru = metin;
    canli.textContent = '';
    requestAnimationFrame(() => {
      canli.textContent = metin;
    });
  }

  function sureTahmini() {
    if (!ilerleme.toplamBayt || Date.now() - kurulumBaslangic < 3000) {
      return 'hesaplanıyor';
    }
    if (ilerleme.toplam > 0 && ilerleme.biten >= ilerleme.toplam) {
      return 'tamamlanıyor';
    }
    if (hizOrnekleri.length < 2) return 'hesaplanıyor';
    const ilk = hizOrnekleri[0];
    const son = hizOrnekleri[hizOrnekleri.length - 1];
    const dt = (son.t - ilk.t) / 1000;
    const db = son.b - ilk.b;
    if (dt < 0.5 || db <= 0) return 'hesaplanıyor';
    const kalanSn = Math.max(1, Math.ceil((ilerleme.toplamBayt - ilerleme.bayt) / (db / dt)));
    if (kalanSn < 60) return 'yaklaşık ' + kalanSn + ' sn';
    const dk = Math.floor(kalanSn / 60);
    const sn = kalanSn % 60;
    return 'yaklaşık ' + dk + ' dk' + (sn ? ' ' + sn + ' sn' : '');
  }

  function cipGuncelle() {
    const asama = durum.asama;
    cip.dataset.durum = asama;
    if (asama === 'hazir') {
      cipNokta.textContent = '●';
      cipYazi.textContent = 'İnternetsiz hazır';
    } else if (asama === 'kuruluyor') {
      cipNokta.textContent = '◐';
      cipYazi.textContent = 'Hazırlanıyor %' + ilerleme.yuzde;
    } else if (asama === 'guncelleme-iniyor') {
      cipNokta.textContent = '◐';
      cipYazi.textContent = 'Yeni sürüm iniyor %' + ilerleme.yuzde;
    } else if (asama === 'guncelleme-hazir') {
      cipNokta.textContent = '●';
      cipYazi.textContent = 'Yeni sürüm hazır — dokun';
    } else if (asama === 'hata') {
      cipNokta.textContent = '●';
      cipYazi.textContent = 'Hazırlık tamamlanamadı — dokun';
    } else {
      cipNokta.textContent = '●';
      cipYazi.textContent = 'Çevrimdışı kullanım yok';
    }
  }

  function ilerlemeOgeleriniGuncelle() {
    if (!ilerlemeOgeleri) return;
    const { cubuk, dolgu, yuzdeEl, detayEl, sureEl, adimlar } = ilerlemeOgeleri;
    cubuk.setAttribute('aria-valuenow', String(ilerleme.yuzde));
    dolgu.style.width = ilerleme.yuzde + '%';
    yuzdeEl.textContent = '%' + ilerleme.yuzde;
    if (ilerleme.toplamBayt > 0) {
      detayEl.textContent =
        mbMetin(ilerleme.bayt) + ' / ' + mbMetin(ilerleme.toplamBayt) + ' MB · ' +
        ilerleme.biten + ' / ' + ilerleme.toplam + ' dosya';
    } else {
      detayEl.textContent = 'Dosya listesi hazırlanıyor…';
    }
    sureEl.textContent = 'Kalan süre: ' + sureTahmini();
    if (adimlar) {
      const biten = ilerleme.biten;
      const toplam = ilerleme.toplam;
      adimlar[0].dataset.durum = biten > 0 ? 'tamam' : 'aktif';
      adimlar[1].dataset.durum = toplam > 0 && biten >= toplam ? 'tamam' : (biten > 0 ? 'aktif' : 'bekliyor');
      adimlar[2].dataset.durum = toplam > 0 && biten >= toplam ? 'aktif' : 'bekliyor';
    }
  }

  function ilerlemeGorunumuKur(guncellemeMi) {
    rozet.className = 'web-kart-rozet web-rozet-islem';
    rozet.textContent = '◐';
    baslik.textContent = guncellemeMi
      ? 'Yeni sürüm indiriliyor'
      : 'İnternetsiz kullanım için hazırlanıyor';

    govde.textContent = '';
    let adimlar = null;
    if (!guncellemeMi) {
      const liste = oge('ol', 'web-adimlar');
      const etiketler = [
        'Dosyalar indiriliyor',
        'Doğrulanıp cihaza kaydediliyor',
        'Hazır'
      ];
      adimlar = etiketler.map((metin, sira) => {
        const li = oge('li', 'web-adim');
        li.dataset.durum = sira === 0 ? 'aktif' : 'bekliyor';
        li.append(oge('span', 'web-adim-no', String(sira + 1)), oge('span', 'web-adim-yazi', metin));
        liste.append(li);
        return li;
      });
      govde.append(liste);
    }

    const cubukSarici = oge('div', 'web-ilerleme-sarici');
    const cubukUst = oge('div', 'web-ilerleme-ust');
    const detayEl = oge('span', 'web-ilerleme-detay');
    const yuzdeEl = oge('span', 'web-ilerleme-yuzde');
    cubukUst.append(detayEl, yuzdeEl);

    const cubuk = oge('div', 'web-ilerleme-cubuk');
    cubuk.setAttribute('role', 'progressbar');
    cubuk.setAttribute('aria-valuemin', '0');
    cubuk.setAttribute('aria-valuemax', '100');
    cubuk.setAttribute('aria-valuenow', String(ilerleme.yuzde));
    const dolgu = oge('div', 'web-ilerleme-dolgu');
    cubuk.append(dolgu);

    const sureEl = oge('p', 'web-ilerleme-sure');
    cubukSarici.append(cubukUst, cubuk, sureEl);
    govde.append(cubukSarici);

    const notEl = oge(
      'p',
      'web-kart-not',
      guncellemeMi
        ? 'Şu anki sürümü kullanmaya devam edebilirsin.'
        : 'Bu sayfa açık kalsın; internet bağlantısı kesilirse kurulum yeniden başlar.'
    );
    govde.append(notEl);

    const dugmeler = oge('div', 'web-dugmeler');
    const arkaPlanDugme = oge('button', 'web-dugme web-dugme-ikincil', 'Arka planda devam et');
    arkaPlanDugme.type = 'button';
    arkaPlanDugme.addEventListener('click', () => kartKapat(true));
    dugmeler.append(arkaPlanDugme);
    govde.append(dugmeler);

    ilerlemeOgeleri = { cubuk, dolgu, yuzdeEl, detayEl, sureEl, adimlar };
    ilerlemeOgeleriniGuncelle();
  }

  function hazirGorunumuKur() {
    ilerlemeOgeleri = null;
    rozet.className = 'web-kart-rozet web-rozet-hazir';
    rozet.textContent = '✓';
    baslik.textContent = 'İnternetsiz kullanıma hazır';

    govde.textContent = '';
    const aciklama = oge(
      'p',
      'web-kart-aciklama',
      'Uygulama cihaza kaydedildi. İnternet bağlantısı olmadan da açıp çalışabilirsin.'
    );
    govde.append(aciklama);

    const liste = oge('dl', 'web-bilgi-listesi');
    const satirlar = [
      ['Sürüm', durum.surum || '—'],
      ['Cihazdaki boyut', durum.toplamBayt ? mbMetin(durum.toplamBayt) + ' MB' : '—'],
      ['Dosya sayısı', durum.dosyaSayisi ? durum.dosyaSayisi + ' dosya' : '—'],
      ['Hazır olduğu tarih', tarihMetin(durum.hazirTarihi)]
    ];
    for (const [etiket, deger] of satirlar) {
      const satir = oge('div', 'web-bilgi-satiri');
      satir.append(oge('dt', '', etiket), oge('dd', '', deger));
      liste.append(satir);
    }
    govde.append(liste);

    if (ios && navigator.standalone !== true) {
      const kutu = oge('div', 'web-ipucu-kutusu');
      kutu.append(
        oge('strong', '', 'Ana Ekrana Ekle'),
        oge('span', '', 'Ana ekrana eklemek için: Paylaş → Ana Ekrana Ekle')
      );
      govde.append(kutu);
    }

    const dugmeler = oge('div', 'web-dugmeler');
    const tamamDugme = oge('button', 'web-dugme web-dugme-birincil', 'Tamam');
    tamamDugme.type = 'button';
    tamamDugme.addEventListener('click', () => kartKapat(true));
    dugmeler.append(tamamDugme);
    govde.append(dugmeler);
  }

  function yeniliklerBolumuEkle() {
    const mevcut = govde.querySelector('.web-yenilikler-kutusu');
    const liste = Array.isArray(bekleyenYenilikler) ? bekleyenYenilikler : [];
    if (!liste.length) {
      mevcut?.remove();
      return;
    }
    const yenilikKutusu = oge('div', 'web-yenilikler-kutusu');
    yenilikKutusu.append(oge('h3', 'web-alt-baslik', 'Bu sürümde neler var'));
    const ul = oge('ul', 'web-yenilikler');
    for (const satir of liste) {
      ul.append(oge('li', '', satir));
    }
    yenilikKutusu.append(ul);
    if (mevcut) {
      mevcut.replaceWith(yenilikKutusu);
    } else {
      const dugmeler = govde.querySelector('.web-dugmeler');
      if (dugmeler) govde.insertBefore(yenilikKutusu, dugmeler);
      else govde.append(yenilikKutusu);
    }
  }

  function guncellemeHazirGorunumuKur() {
    ilerlemeOgeleri = null;
    rozet.className = 'web-kart-rozet web-rozet-hazir';
    rozet.textContent = '★';
    baslik.textContent = 'Yeni sürüm hazır — yenilemen gerekiyor';

    govde.textContent = '';
    govde.append(oge(
      'p',
      'web-kart-aciklama',
      'Yeni sürüm indirildi ve internetsiz kullanıma hazır. Geçmek için uygulamanın bir kez yenilenmesi gerekiyor; ilerlemen ve hesabın korunur.'
    ));

    yeniliklerBolumuEkle();

    const dugmeler = oge('div', 'web-dugmeler web-dugmeler-cift');
    const yenileDugme = oge('button', 'web-dugme web-dugme-birincil web-dugme-buyuk', 'Şimdi yenile');
    yenileDugme.id = 'web-simdi-yenile';
    yenileDugme.type = 'button';

    const sonraDugme = oge('button', 'web-dugme web-dugme-ikincil', 'Sonra');
    sonraDugme.id = 'web-sonra';
    sonraDugme.type = 'button';

    yenileDugme.addEventListener('click', () => {
      if (!kayit?.waiting) {
        location.reload();
        return;
      }
      yenilemeIstendi = true;
      yenileDugme.disabled = true;
      sonraDugme.disabled = true;
      yenileDugme.textContent = 'Yenileniyor…';
      kayit.waiting.postMessage({ tur: 'guncelle' });
    });
    sonraDugme.addEventListener('click', () => kartKapat(true));

    dugmeler.append(yenileDugme, sonraDugme);
    govde.append(dugmeler);
  }

  function hataGorunumuKur() {
    ilerlemeOgeleri = null;
    rozet.className = 'web-kart-rozet web-rozet-hata';
    rozet.textContent = '!';
    baslik.textContent = 'Hazırlık tamamlanamadı';

    govde.textContent = '';
    govde.append(oge(
      'p',
      'web-kart-aciklama',
      'Çevrimdışı dosyalar kaydedilemedi. Olası nedenler:'
    ));

    const nedenler = oge('ul', 'web-yenilikler');
    for (const metin of [
      'İnternet bağlantısı kurulum bitmeden kesildi',
      'Cihazda yeterli depolama alanı dolu olabilir',
      'Sayfa yüklenirken geçici bir ağ hatası oluştu'
    ]) {
      nedenler.append(oge('li', '', metin));
    }
    govde.append(nedenler);

    const dugmeler = oge('div', 'web-dugmeler');
    const tekrarDugme = oge('button', 'web-dugme web-dugme-birincil', 'Yeniden dene');
    tekrarDugme.type = 'button';
    tekrarDugme.addEventListener('click', () => location.reload());
    dugmeler.append(tekrarDugme);
    govde.append(dugmeler);
  }

  function desteklenmiyorGorunumuKur() {
    ilerlemeOgeleri = null;
    rozet.className = 'web-kart-rozet web-rozet-hata';
    rozet.textContent = '!';
    baslik.textContent = 'Bu tarayıcıda internetsiz kullanım yok';

    govde.textContent = '';
    const adimlar = oge('ol', 'web-adimlar');
    const metinler = [
      "Safari'yi aç (başka uygulamanın içinden değil, gizli sekme olmadan)",
      'Bu adresi yaz',
      'Paylaş → Ana Ekrana Ekle'
    ];
    metinler.forEach((metin, sira) => {
      const li = oge('li', 'web-adim');
      li.dataset.durum = 'bekliyor';
      li.append(oge('span', 'web-adim-no', String(sira + 1)), oge('span', 'web-adim-yazi', metin));
      adimlar.append(li);
    });
    govde.append(adimlar);

    const adresKutu = oge('div', 'web-adres-kutusu');
    const girdi = document.createElement('input');
    girdi.type = 'text';
    girdi.readOnly = true;
    girdi.className = 'web-adres-girdisi';
    girdi.value = location.href;
    girdi.setAttribute('aria-label', 'Uygulama adresi');

    const kopyala = oge('button', 'web-dugme web-dugme-ikincil web-kopyala-btn', 'Adresi kopyala');
    kopyala.type = 'button';
    const kopyaNot = oge('p', 'web-kart-not');
    kopyaNot.hidden = true;

    const elleSec = () => {
      girdi.focus();
      girdi.select();
      girdi.setSelectionRange(0, girdi.value.length);
      kopyaNot.textContent = 'Otomatik kopyalanamadı; seçili adresi kopyalayabilirsin.';
      kopyaNot.hidden = false;
    };

    kopyala.addEventListener('click', () => {
      if (!navigator.clipboard?.writeText) {
        elleSec();
        return;
      }
      navigator.clipboard.writeText(location.href).then(() => {
        kopyala.textContent = 'Kopyalandı ✓';
        kopyaNot.textContent = 'Adres panoya kopyalandı.';
        kopyaNot.hidden = false;
      }, elleSec);
    });

    adresKutu.append(girdi, kopyala);
    govde.append(adresKutu, kopyaNot);

    const dugmeler = oge('div', 'web-dugmeler');
    const tamamDugme = oge('button', 'web-dugme web-dugme-birincil', 'Tamam');
    tamamDugme.type = 'button';
    tamamDugme.addEventListener('click', () => kartKapat(true));
    dugmeler.append(tamamDugme);
    govde.append(dugmeler);
  }

  function gorunumuKur(hedef) {
    if (aktifGorunum === hedef) {
      if (hedef === 'kuruluyor' || hedef === 'guncelleme-iniyor') {
        ilerlemeOgeleriniGuncelle();
      } else if (hedef === 'guncelleme-hazir') {
        yeniliklerBolumuEkle();
      }
      return;
    }
    aktifGorunum = hedef;
    if (hedef === 'kuruluyor') ilerlemeGorunumuKur(false);
    else if (hedef === 'guncelleme-iniyor') ilerlemeGorunumuKur(true);
    else if (hedef === 'hazir') hazirGorunumuKur();
    else if (hedef === 'guncelleme-hazir') guncellemeHazirGorunumuKur();
    else if (hedef === 'hata') hataGorunumuKur();
    else if (hedef === 'desteklenmiyor') desteklenmiyorGorunumuKur();
  }

  function kartAc(otomatik = false) {
    if (!otomatik) kullaniciKapatti = false;
    gorunumuKur(durum.asama);
    if (!acik) {
      const etkin = document.activeElement;
      if (etkin && !kart.contains(etkin)) sonOdak = etkin;
      acik = true;
      arkaplan.hidden = false;
      cip.setAttribute('aria-expanded', 'true');
    }
    const odaklanacak = govde.querySelector('.web-dugme-birincil') || kart;
    requestAnimationFrame(() => {
      if (acik) odaklanacak.focus({ preventScroll: true });
    });
  }

  function kartKapat(kullaniciTarafindan = true) {
    if (kullaniciTarafindan) kullaniciKapatti = true;
    if (!acik) return;
    acik = false;
    arkaplan.hidden = true;
    cip.setAttribute('aria-expanded', 'false');
    const hedef = sonOdak && document.contains(sonOdak) ? sonOdak : cip;
    sonOdak = null;
    hedef.focus({ preventScroll: true });
  }

  function asamaAyarla(yeniAsama, duyuruMetni) {
    durum.asama = yeniAsama;
    cipGuncelle();
    if (acik) gorunumuKur(yeniAsama);
    if (duyuruMetni) duyur(duyuruMetni);
  }

  cip.addEventListener('click', () => kartAc(false));
  kapatDugme.addEventListener('click', () => kartKapat(true));

  document.addEventListener('keydown', olay => {
    if (!acik) return;
    if (olay.key === 'Escape') {
      olay.preventDefault();
      kartKapat(true);
      return;
    }
    if (olay.key === 'Tab') {
      const odaklanabilir = [...kart.querySelectorAll('button:not(:disabled), input, [tabindex="0"]')]
        .filter(el => el.offsetParent !== null);
      if (!odaklanabilir.length) return;
      const ilk = odaklanabilir[0];
      const son = odaklanabilir[odaklanabilir.length - 1];
      if (olay.shiftKey && (document.activeElement === ilk || document.activeElement === kart)) {
        olay.preventDefault();
        son.focus();
      } else if (!olay.shiftKey && document.activeElement === son) {
        olay.preventDefault();
        ilk.focus();
      }
    }
  });

  if (!isci) {
    asamaAyarla('desteklenmiyor', 'Bu tarayıcıda internetsiz kullanım desteklenmiyor.');
    let goruldu = false;
    try {
      goruldu = Boolean(localStorage.getItem(DESTEK_ANAHTARI));
      if (!goruldu) localStorage.setItem(DESTEK_ANAHTARI, '1');
    } catch {}
    if (!goruldu) kartAc(true);
    return;
  }

  function bekleyeniGoster() {
    if (!kayit?.waiting || (!denetci && !durum.hazir)) return;
    const yeniBekleyen = kayit.waiting !== gosterilenBekleyen;
    gosterilenBekleyen = kayit.waiting;
    if (yeniBekleyen) {
      kullaniciKapatti = false;
      bekleyenYenilikler = null;
      if (acik && aktifGorunum === 'guncelleme-hazir') yeniliklerBolumuEkle();
    }
    if (yeniBekleyen || !bekleyenYenilikler) {
      kayit.waiting.postMessage({ tur: 'yenilikler' });
    }
    asamaAyarla('guncelleme-hazir', 'Yeni sürüm hazır — yenilemen gerekiyor.');
    if (!kullaniciKapatti) kartAc(true);
  }

  isci.addEventListener('controllerchange', () => {
    if (yenilemeIstendi || (denetci && isci.controller)) {
      location.reload();
      return;
    }
    denetci = isci.controller;
    denetci?.postMessage({ tur: 'durum' });
  });

  isci.addEventListener('message', ({ data, source }) => {
    if (data?.tur === 'ilerleme') {
      // Bildirimlerin sırası garanti değildir: hazır olan sürümün geç gelen ilerlemesi yok sayılır.
      if (durum.hazir && data.surum && data.surum === durum.surum) return;
      // Yeni sürüm hazır ekranı gösterildiyse indirmenin geç gelen ilerlemesi onu geri almaz.
      if (durum.asama === 'guncelleme-hazir' && kayit?.waiting) return;
      const guncellemeMi = data.surum
        ? (Boolean(durum.surum) && data.surum !== durum.surum) || (!ilkKurulum && !durum.surum)
        : Boolean(denetci || durum.hazir);
      const simdi = Date.now();
      const beklenenAsama = guncellemeMi ? 'guncelleme-iniyor' : 'kuruluyor';
      if (durum.asama !== beklenenAsama || !kurulumBaslangic) {
        kurulumBaslangic = simdi;
        hizOrnekleri = [];
      }
      const bayt = Number(data.bayt) || 0;
      const toplamBayt = Number(data.toplamBayt) || 0;
      const yuzde = toplamBayt > 0 ? Math.min(100, Math.floor(100 * bayt / toplamBayt)) : 0;
      ilerleme = {
        biten: Number(data.biten) || 0,
        toplam: Number(data.toplam) || 0,
        bayt,
        toplamBayt,
        yuzde
      };
      hizOrnekleri.push({ t: simdi, b: bayt });
      while (hizOrnekleri.length > 2 && simdi - hizOrnekleri[0].t > 5000) {
        hizOrnekleri.shift();
      }
      asamaAyarla(
        beklenenAsama,
        guncellemeMi ? 'Yeni sürüm indiriliyor.' : 'İnternetsiz kullanım için hazırlanıyor.'
      );
      if (!guncellemeMi && ilkKurulum && !kullaniciKapatti && !acik) {
        kartAc(true);
      }
    }

    if (data?.tur === 'hata') {
      if (durum.hazir || denetci) {
        // Güncelleme yarıda kesilirse eski sürüm çalışmaya devam eder.
        if (kayit?.waiting) bekleyeniGoster();
        else asamaAyarla('hazir');
        return;
      }
      asamaAyarla('hata', 'Çevrimdışı hazırlık tamamlanamadı.');
    }

    if (data?.tur === 'yenilikler' && kayit?.waiting && source === kayit.waiting) {
      bekleyenYenilikler = Array.isArray(data.liste)
        ? data.liste.filter(satir => typeof satir === 'string' && satir.trim())
        : [];
      if (acik && aktifGorunum === 'guncelleme-hazir') yeniliklerBolumuEkle();
    }

    if (data?.tur === 'hazir' && (source === isci.controller || source === kayit?.active)) {
      durum.surum = data.surum || '';
      durum.hazir = true;
      durum.toplamBayt = Number(data.toplamBayt) || ilerleme.toplamBayt || durum.toplamBayt;
      durum.dosyaSayisi = Number(data.dosyaSayisi) || ilerleme.toplam || durum.dosyaSayisi;
      durum.hazirTarihi = hazirTarihiAl(durum.surum);

      if (kayit?.waiting) {
        bekleyeniGoster();
        return;
      }
      if (durum.asama === 'guncelleme-iniyor' || durum.asama === 'guncelleme-hazir') {
        return;
      }
      asamaAyarla('hazir', 'İnternetsiz kullanıma hazır.');
      if (ilkKurulum && !kullaniciKapatti) {
        kartAc(true);
      }
    }
  });

  if (!denetci) {
    kurulumBaslangic = Date.now();
    asamaAyarla('kuruluyor', 'İnternetsiz kullanım için hazırlanıyor.');
    kartAc(true);
  } else {
    asamaAyarla('hazir');
    denetci.postMessage({ tur: 'durum' });
  }

  navigator.storage?.persist?.().catch(() => {});
  isci.register('sw.js', { updateViaCache: 'none' }).then(sonuc => {
    kayit = sonuc;
    if (kayit.active) {
      if (!denetci && !kayit.installing && !kayit.waiting) {
        // Önbellek atlamalı yenileme gibi durumlarda etkin işçi zaten hazırdır.
        ilkKurulum = false;
        if (acik && durum.asama === 'kuruluyor' && !kullaniciKapatti) kartKapat(false);
      }
      if (kayit.active !== denetci) kayit.active.postMessage({ tur: 'durum' });
    }
    bekleyeniGoster();
    function kurulumuIzle() {
      const kurulan = kayit.installing;
      if (!kurulan) return;
      function durumuGoster() {
        if (kurulan.state === 'installed') bekleyeniGoster();
        if (kurulan.state === 'redundant') {
          if (durum.hazir || denetci) {
            if (kayit.waiting) bekleyeniGoster();
            else asamaAyarla('hazir');
          } else {
            asamaAyarla('hata', 'Çevrimdışı hazırlık tamamlanamadı.');
          }
        }
      }
      kurulan.addEventListener('statechange', durumuGoster);
      durumuGoster();
    }
    kayit.addEventListener('updatefound', kurulumuIzle);
    kurulumuIzle();
  }).catch(() => {
    if (!durum.hazir && !denetci) {
      asamaAyarla('hata', 'Çevrimdışı hazırlık tamamlanamadı.');
    }
  });

  function guncellemeDenetle() {
    if (!kayit || !navigator.onLine) return;
    const simdi = Date.now();
    if (simdi - sonDenetimZamani < DENETIM_ARALIGI_MS) return;
    sonDenetimZamani = simdi;
    kayit.update().catch(() => {});
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') guncellemeDenetle();
  });
  window.addEventListener('pageshow', olay => {
    if (olay.persisted) guncellemeDenetle();
  });
  setInterval(guncellemeDenetle, PERIYODIK_DENETIM_MS);
})();
