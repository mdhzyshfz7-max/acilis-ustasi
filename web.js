(() => {
  'use strict';

  const isci = navigator.serviceWorker;
  if (!isci) {
    // Başka bir uygulamanın içindeki tarayıcı ya da gizli sekme: çevrimdışı kullanım yok, bunu söyle.
    const uyari = document.createElement('div');
    uyari.id = 'web-durum-paneli';
    uyari.innerHTML = '<p role="status">Bu tarayıcı internetsiz kullanımı desteklemiyor. Sayfayı Safari\'de (gizli sekme olmadan) açıp Paylaş → Ana Ekrana Ekle\'yi kullanın.</p>';
    document.body.append(uyari);
    return;
  }

  const durum = { surum: '', hazir: false };
  globalThis.WebSurum = durum;

  const panel = document.createElement('div');
  panel.id = 'web-durum-paneli';
  panel.innerHTML = `
    <p id="web-durum" role="status" aria-atomic="true" hidden></p>
    <button id="web-guncelle" type="button" hidden>Yeni sürüm hazır — Yenile</button>
    <div id="web-ios-ipucu" hidden>
      <span>Ana ekrana eklemek için Paylaş → Ana Ekrana Ekle</span>
      <button type="button" aria-label="Ana ekran ipucunu kapat">Kapat</button>
    </div>`;
  document.body.append(panel);

  const rozet = panel.querySelector('#web-durum');
  const dugme = panel.querySelector('#web-guncelle');
  const ipucu = panel.querySelector('#web-ios-ipucu');
  const hazirlik = 'Çevrimdışı kullanım için hazırlanıyor…';
  const hata = 'Çevrimdışı hazırlık tamamlanamadı, internete bağlıyken yeniden açın';
  let kayit;
  let denetci = isci.controller;
  let zamanlayici;

  function yaz(metin) {
    clearTimeout(zamanlayici);
    rozet.textContent = metin;
    rozet.hidden = false;
  }

  function bekleyeniGoster() {
    if (!kayit.waiting) return;
    clearTimeout(zamanlayici);
    rozet.hidden = true;
    dugme.hidden = false;
  }

  isci.addEventListener('controllerchange', () => {
    if (denetci && isci.controller) {
      location.reload();
      return;
    }
    denetci = isci.controller;
    denetci?.postMessage({ tur: 'durum' });
  });

  isci.addEventListener('message', ({ data, source }) => {
    if (data?.tur === 'ilerleme') {
      const yuzde = Math.floor(100 * data.bayt / data.toplamBayt);
      const mb = bayt => (bayt / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
      // Çalışan sürüm hazırsa bu ilerleme yeni sürümün indirilmesidir.
      yaz((durum.hazir ? 'Yeni sürüm indiriliyor…' : hazirlik) + ' %' + yuzde + ' (' + mb(data.bayt) + '/' + mb(data.toplamBayt) + ' MB)');
    }
    if (data?.tur === 'hata') yaz(hata);
    if (data?.tur === 'hazir' && source === isci.controller) {
      durum.surum = data.surum;
      durum.hazir = true;
      // Her açılışta kısa süre görünür: kullanıcı internetsiz kullanıma hazır olduğunu bilsin.
      if (rozet.hidden || rozet.textContent.startsWith(hazirlik)) {
        yaz('Çevrimdışı kullanıma hazır ✓');
        zamanlayici = setTimeout(() => { rozet.hidden = true; }, 6000);
      }
    }
  });

  dugme.addEventListener('click', () => {
    if (!kayit.waiting) return;
    dugme.disabled = true;
    kayit.waiting.postMessage({ tur: 'guncelle' });
  });

  const ios = /iPad|iPhone/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (ios && navigator.standalone !== true) {
    const anahtar = 'acilis-ustasi-ana-ekran-ipucu';
    try {
      if (!localStorage.getItem(anahtar)) {
        ipucu.hidden = false;
        localStorage.setItem(anahtar, '1');
      }
    } catch {
      ipucu.hidden = false;
    }
    ipucu.querySelector('button').addEventListener('click', () => { ipucu.hidden = true; });
  }

  if (!denetci) yaz(hazirlik + ' %0');
  denetci?.postMessage({ tur: 'durum' });

  navigator.storage?.persist?.().catch(() => {});
  isci.register('sw.js', { updateViaCache: 'none' }).then(sonuc => {
    kayit = sonuc;
    bekleyeniGoster();
    function kurulumuIzle() {
      const kurulan = kayit.installing;
      if (!kurulan) return;
      function durumuGoster() {
        if (kurulan.state === 'installed') bekleyeniGoster();
        if (kurulan.state === 'redundant') yaz(hata);
      }
      kurulan.addEventListener('statechange', durumuGoster);
      durumuGoster();
    }
    kayit.addEventListener('updatefound', kurulumuIzle);
    kurulumuIzle();
  }).catch(() => { if (!durum.hazir) yaz(hata); });
})();
