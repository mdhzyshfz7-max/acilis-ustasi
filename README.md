# Kaynaklar ve lisanslar

Satranç Açılış Ustası'nın kodu, arayüzü, ders metinleri ve yapay zekâları (Zoktan, Zekten, Zohum, Zekduo, Sekhum) bu projede yazıldı ve eğitildi. Başka bir satranç motorunun kodu, ağırlığı ya da tablosu kullanılmadı.

## Veri
- **Zoktan'ın değerlendirme ağı** Leela Chess Zero eğitim verisiyle eğitildi. Bu veri Open Database License (ODbL 1.0) ile, tek tek içerikleri Database Contents License (DbCL 1.0) ile paylaşılıyor: https://lczero.org/blog/2021/06/the-importance-of-open-data · https://opendatacommons.org/licenses/odbl/1-0/
- **Bulmacalar, insan oyunu verisi (Zohum, Sekhum, düşünme süreleri) ve açılış adları** Lichess açık veritabanından (CC0) ve lichess-org/chess-openings'ten (CC0) alındı. Teşekkürler Lichess: https://database.lichess.org

## Görseller
- **Taş çizimleri** Colin M.L. Burnett'in (Cburnett) Wikimedia Commons'taki çizimlerinden uyarlandı. Yazarın sunduğu lisanslardan BSD (3 maddeli) seçildi: https://commons.wikimedia.org/wiki/File:Chess_klt45.svg

  > Copyright © Colin M.L. Burnett. All rights reserved.
  > Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
  > 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
  > 2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
  > 3. Neither the name of the author nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.
  > THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

## Ses
- **Video ders sesleri yapay zekâyla üretildi.** Ses modeli: Trendyol-TTS (MIT), VoxCPM2 (Apache-2.0) üzerine kurulu. https://huggingface.co/Trendyol/Trendyol-TTS · https://huggingface.co/openbmb/VoxCPM2
- Tahta ve oyun sesleri uygulamanın içinde, kayıt kullanılmadan üretilir.

## Yazılım
- Zoktan'ın tarayıcı sürümü Emscripten ile derlendi (MIT / University of Illinois NCSA): https://github.com/emscripten-core/emscripten
