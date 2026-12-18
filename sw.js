'use strict';

const SURUM = '6ba07c241e84';
const DOSYALAR = [["bulmaca-arsivi.json",9405952,"56ed32581116888d0b1ec30f72401be6de926e9cbb7f890b12be1164e7dce9fb"],["index.html",17764390,"39c56af412aeee83024b1220a5c4e24600fd263310e37d7e4961514a4e4c4d1a"],["manifest.webmanifest",625,"730ace6aadb47d786af64f4bd2eb2c8ce78a5a16f09d46f844692ce5de665b84"],["ses/0.json",3663780,"590edd04967605c0e00cd6f803e8fb1dba488862f4ff74ed0f898c9c026efe52"],["ses/1.json",3010085,"f20cac092ef5e79cc77aa7c58ddbb667bb03c5230072e99316190b6fc42f1dd0"],["ses/10.json",2382568,"354ec0749d67b0274e9b2d1cae7c6ae0baa63631e5289a22e6397f5fe3cc02b4"],["ses/11.json",3924466,"b2764f1ef639a38ad2e96cecd690da08dce6984c9afb66996201a0a0b5e73a80"],["ses/12.json",3220270,"04cd1a374de0bbd86301573f036e9684235f044013b4fb515c4a91bd1fad1316"],["ses/13.json",2672566,"7b16dd4eb72aad7189e3f2cd6a0d1410586b9bdef6a55dde73b36ff82ebb2dc6"],["ses/14.json",2823484,"9265f2ddc6dac536c803b92dd8a707ada45bed329af2669d56530bd622168e56"],["ses/15.json",2762594,"4cc96effa8fba8a38c1725c359b98e0c0fdc4ae2acb629a694c03cd98a3a2e8b"],["ses/16.json",4617308,"20aaa6207301e1d57d7df9ffe83383cee941fc6ce7e64632e42919864f26adaf"],["ses/17.json",3583821,"2731e4c16876d0f180b44da526b6eb0f71f7b68597229f0fc9f9996e0fec9eef"],["ses/18.json",2601354,"52c988d7a4e87bc1a83926cb0262c4efa8365214a5812794049e0bdc99be3495"],["ses/19.json",2536121,"0cc797ba9e42da3d9c991f8761db297eb4d26a6b1a707eb75b2806e542a2b635"],["ses/2.json",5544820,"a3daea848904a4300c861f73cee42e40985945988fe54c510f0634936537acc5"],["ses/3.json",3010286,"37822ed9c3e8abbf63851ba23c9ffb1ec08cb54c1fcdd22c910ab5e1a79b5d4b"],["ses/4.json",3573279,"cb2d3177474517f08ea80cd87ec46d001585af14e7dfc5c57fe9da341bd9e838"],["ses/5.json",2776965,"a6e536904b7df0e1b88c1165cdf962a9dacd57b029504eafcb79a66e11f01d20"],["ses/6.json",5229696,"7d2b8ae3fc7d3416b3a3eea71c43f4a0f5715286c29a1d717070f2310edc36f0"],["ses/7.json",2931017,"b39fbbafe4fc88123cc7ce1a8b44d46a47bb03ce6b75ce9f213d0851d37b38d5"],["ses/8.json",805481,"5ec3223d7ed30ae937ee03ab531b26efb24d9846871c27d1c0cf4d0e21721886"],["ses/9.json",7045028,"a64e23cab722d261d77a4c6da5869b7f7178ccf8f91fe461ca50eed8f1ac30ef"],["ses/ortak.json",3082093,"526e4060ac8b8ecfd166536f28ce599c6574b7ebd58b4d45743989ae0ee0b566"],["simge-180.png",577,"5d6596b87b2c5354e61c46561f9be20c7565953a39da78741fb088dba395a475"],["simge-192.png",622,"858c7cb0ce1116462494af24b018dbd102be57ce839f63f4d8eee07864fd2784"],["simge-512.png",1983,"4d3420d227d5b9aecb4440dd5acedc2b4c7284f05624570e994470bb8957aa6d"],["web.js",25973,"953d80c5836565e7bb767d967476f64ff12b671fe155eb82112b5da5ea046012"],["zaman_verisi.json",1075203,"dbd8696f56fa2e7c84be43bee61a6d008dd0124fce1bc14d2d688c8ded2caad7"]];
const YENILIKLER = ["88 açılış, 226 ana ve 674 yan varyant; ana hatlar en az 20 yarım hamle, notlar daha ayrıntılı", "Şah Gambiti en zengin açılış: 11 ana, 37 yan varyant", "Analiz: \"Müthiş (!!)\" yalnız gerçek taş fedasına veriliyor", "Botların gücü ölçümle yazdıkları Elo'ya yaklaştırıldı", "Zoktan 3400 ve Tuzaklı (!?) hamle işareti"];
const ONBELLEK_ONEKI = 'acilis-ustasi-';
const ONBELLEK = ONBELLEK_ONEKI + SURUM;
const ADRES = self.registration.scope;

async function yayinla(ileti) {
  const sayfalar = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const sayfa of sayfalar) {
    if (sayfa.url.startsWith(ADRES)) sayfa.postMessage(ileti);
  }
}

async function toplamBaytHesapla(isciBayt) {
  if (typeof isciBayt !== 'number') {
    try {
      const kayit = await caches.match(new URL('sw.js', ADRES), { cacheName: ONBELLEK });
      isciBayt = kayit ? (await kayit.arrayBuffer()).byteLength : 0;
    } catch {
      isciBayt = 0;
    }
  }
  return isciBayt + DOSYALAR.reduce((toplam, [, boy]) => toplam + boy, 0);
}

self.addEventListener('install', olay => {
  olay.waitUntil((async () => {
    try {
      const onbellek = await caches.open(ONBELLEK);
      const secenekler = { cache: 'no-store', mode: 'same-origin', redirect: 'error' };
      const isci = await fetch(new URL('sw.js', ADRES), secenekler);
      if (!isci.ok) throw new Error('sw.js indirilemedi.');
      const isciKodu = await isci.clone().text();
      if (!isciKodu.includes("const SURUM = '" + SURUM + "';")) {
        throw new Error('Kurulum sırasında web sürümü değişti.');
      }

      let bayt = new TextEncoder().encode(isciKodu).length;
      await onbellek.put(new URL('sw.js', ADRES), isci);
      const toplamBayt = await toplamBaytHesapla(bayt);
      const toplam = DOSYALAR.length + 1;
      let biten = 1;
      await yayinla({ tur: 'ilerleme', surum: SURUM, biten, toplam, bayt, toplamBayt });
      for (const [ad, boy, ozet] of DOSYALAR) {
        const url = new URL(ad, ADRES);
        const yanit = await fetch(url, secenekler);
        if (!yanit.ok) throw new Error(ad + ' indirilemedi.');
        const icerik = await yanit.clone().arrayBuffer();
        const sayilar = new Uint8Array(await crypto.subtle.digest('SHA-256', icerik));
        const dogrulama = Array.from(sayilar, sayi => sayi.toString(16).padStart(2, '0')).join('');
        if (dogrulama !== ozet) throw new Error(ad + ' sürümle uyuşmuyor.');
        await onbellek.put(url, yanit);
        bayt += boy;
        await yayinla({ tur: 'ilerleme', surum: SURUM, biten: ++biten, toplam, bayt, toplamBayt });
      }
    } catch (hata) {
      await caches.delete(ONBELLEK);
      await yayinla({ tur: 'hata', surum: SURUM });
      throw hata;
    }
  })());
});

self.addEventListener('activate', olay => {
  olay.waitUntil((async () => {
    const adlar = await caches.keys();
    await Promise.all(adlar.filter(ad => ad.startsWith(ONBELLEK_ONEKI) && ad !== ONBELLEK)
      .map(ad => caches.delete(ad)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', olay => {
  const { request } = olay;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = request.mode === 'navigate' ? new URL('index.html', ADRES) : request;
  olay.respondWith((async () => {
    const kayit = await caches.match(url, { cacheName: ONBELLEK, ignoreSearch: true });
    return kayit || fetch(request);
  })());
});

self.addEventListener('message', olay => {
  if (olay.data?.tur === 'guncelle') {
    olay.waitUntil(self.skipWaiting());
  }
  if (olay.data?.tur === 'durum') {
    olay.waitUntil((async () => {
      const toplamBayt = await toplamBaytHesapla();
      olay.source?.postMessage({
        tur: 'hazir',
        surum: SURUM,
        toplamBayt,
        dosyaSayisi: DOSYALAR.length + 1
      });
    })());
  }
  if (olay.data?.tur === 'yenilikler') {
    olay.source?.postMessage({
      tur: 'yenilikler',
      surum: SURUM,
      liste: YENILIKLER
    });
  }
});
