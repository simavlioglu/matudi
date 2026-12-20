# Ortak kurallar: Discord arkadaş grubu için online tarayıcı oyunları

Kullanıcı Türk (Taha). Arkadaşlarıyla Discord'da sesli konuşurken, her biri kendi telefonundan ya da bilgisayarından aynı sayfayı açıp birlikte oynayacak. Bütün arayüz metinleri TÜRKÇE olacak.

## Teknik çerçeve (zorunlu)
- Her oyun TEK bir dosya: `/home/claude/games/<oyun>/index.html`. HTML, CSS ve JS aynı dosyada. Dış kaynak gerekiyorsa sadece cdnjs.cloudflare.com veya cdn.jsdelivr.net/npm kullan (mümkünse hiç kullanma).
- Sayfa claude.ai'de DEĞİL, kullanıcının ücretsiz bir statik siteye (GitHub Pages / Netlify) koyacağı düz bir HTML dosyası olacak. Arkadaşları hesapsız, sadece linkle girecek. Online kısım için `/home/claude/games/_lib/net.js` dosyasını OKU; `<head>` içine `<script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>` koy ve net.js içeriğini aynen kendi `<script>`ine kopyala (Net nesnesi, PeerJS/WebRTC yıldız topoloji). Başka ağ yöntemi kullanma.
  - Başta `Net.init("<oyun-id>")`. Lobi: isim kutusu (localStorage, try/catch), iki seçenek: "Oda kur" (`await Net.host(isim)` → kod döner) ve "Odaya katıl" (kod kutusu + `await Net.join(kod, isim)`). URL'de `?oda=KOD` varsa (`Net.codeFromUrl()`) katıl ekranı kod dolu açılsın. Lobide büyük kod, "Davet linkini kopyala" (`Net.inviteLink()`, navigator.clipboard + yedek), oyuncu listesi, ev sahibi 👑. Hataları (oda yok, dolu, bağlanamadı) Türkçe göster. Bağlanırken yükleniyor animasyonu.
  - Bütün doğru durum SADECE ev sahibinde hesaplanır (`Net.isHost()`), `Net.publish(state)` ile herkese gider. Oyuncular `Net.act({...})` yollar; host `Net.onAction((peer, act) => ...)` ile doğrular (host'un kendi hamlesi de buradan gelir). `act.t === "_join"` / `"_leave"` olayları oyuncu giriş/çıkışında gelir: oyun ortasında çıkan oyuncuyu atla/elet, katılanı izleyici yap ya da sonraki tura al. Herkes `Net.onUpdate(render)` ile çizer; durum `Net.state()`, liste `Net.players()`.
  - Gizli bilgi (el kartları, kelime, rol) ASLA publish'e konmaz: `Net.whisper(peer, obj)` ile sadece o oyuncuya gönder (host kendine de whisper yapar); oyuncu `Net.secret()` / `Net.onWhisper` ile okur. Yeni el/turda tekrar whisper et.
  - Anlık efektler/çizim akışı için `Net.emit(topic, data)` (host→herkes) ve `Net.on(topic, fn)`; oyuncudan gelen çizimi host act ile alıp emit ile dağıtabilir.
  - Ev sahibi ayrılırsa `Net.onClose` tetiklenir: "Ev sahibi ayrıldı" ekranı ve lobiye dön düğmesi. (Host devri yok.)
  - Zamanlayıcılar: durumda bitiş anını SÜRE olarak değil, host'un hesapladığı "kalan ms" + yayın anı olarak gönder, ya da istemci aldığı anda kendi saatine çevirsin (cihaz saatleri farklı olabilir). Host süreyi setInterval ile denetler.
  - Telefon ekranı kilitlenirse bağlantı kopabilir; lobide "Ev sahibi ekranı açık tutsun" ipucu ver. Mümkünse Wake Lock API (navigator.wakeLock, try/catch) iste.
  - Ağ olmadan da denenebilsin diye mümkünse "Tek başına dene / botlarla" modu ekle (özellikle kart oyunlarında).
- Diğer kişilerden gelen hiçbir metni innerHTML ile basma: textContent kullan ya da escape et (isimler, tahminler, sohbet).
- Mobil öncelikli (dikey telefon ~380px) ama masaüstünde de güzel. Dokunmatik dostu büyük düğmeler.
- Kesinlikle gerçek para yok; sanal jeton/puan.
- Telifli karakter, logo, marka adı, gerçek oyunların ismi/çizimi YOK. Mekanik ilham serbest, isim ve çizim bizim. (Gerçek film/dizi/yemek/futbolcu isimlerini veri olarak kullanmak serbest.)

## Kalite çıtası (kullanıcı önceki sürümleri "dandik" buldu)
- Gerçek bir mobil oyun gibi görünmeli: güçlü tema, gradyanlar, gölgeler, cam/parlak paneller, canlı renkler, büyük kalın başlık logosu, akıcı CSS animasyonları (kart dağıtma, çevirme, sayaç, konfeti, sallanma), Web Audio ile küçük sentez sesler (kapatma düğmesiyle).
- Emoji yerine mümkün olduğunca inline SVG çizimler kullan (kartlar, karakterler, masalar, ikonlar).
- Akış eksiksiz olmalı: lobi → oyun → tur sonu → skor tablosu → tekrar oyna. Boş/yarım ekran, "yakında" düğmesi olmasın.
- Kural/nasıl oynanır penceresi olsun (kısa, Türkçe).

## Doğrulama (bitirmeden önce zorunlu)
1. Script'i çıkarıp `node --check` ile sözdizimini doğrula.
2. Saf oyun mantığını (el değerlendirme, puanlama, eşleştirme vb.) node'da küçük testlerle dene.
3. Mümkünse sayfayı headless tarayıcıyla aç (PeerJS CDN'i burada yüklenmeyebilir; Net.init false dönerse de sayfa çökmeden lobi çizilmeli) (ör. `npx playwright` veya `pip install playwright` kurulabiliyorsa) ve konsol hatası olmadığına, lobi ekranının çizildiğine bak; kurulamazsa bunu raporda söyle. Online kısmı burada test edilemez; tek kişilik/deneme modunun çalıştığından emin ol.
4. YAYINLAMA YAPMA (artifact araçlarını kullanma). Sadece dosyayı yaz. Ana sayfaya dönüş için sol üstte küçük bir "← Oyunlar" linki koy (href="../index.html").

## Rapor
Bitince kısa rapor ver: dosya yolu, oyunun özeti, neyi test ettin, bilinen eksikler. Kullanıcıya soru sorma; kararları kendin ver.
