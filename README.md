# Sortday sitesi

Her gün beş kartı doğru sıraya dizdiğin bir günlük bulmaca. Tüm site düz HTML, CSS ve JavaScript; sunucu, veritabanı ya da derleme gerekmiyor.

## Dosyalar

- **index.html** ve **game.js:** oyun, istatistik, seri, "nasıl oynanır" kutusu ve bir sonraki bulmacaya geri sayım
- **puzzles.js:** 59 bulmaca, her kartın bir resmi (emoji) var. En üstteki `SORTDAY_START` 1 numaralı bulmacanın tarihi. Yayın gününe göre değiştir.
- **about.html, privacy.html, 404.html:** AdSense başvurusu için gereken sayfalar
- **style.css ve theme.css:** temel stil ve retro piksel görünümü
- **favicon.svg, robots.txt**

## Yayına almadan önce

1. Hakkında ve Gizlilik sayfalarında iletişim için `github.com/misutea16/sortday/issues` adresi yazıyor. Bu yüzden repoyu `sortday` adıyla aç. Başka bir ad verirsen bu iki sayfadaki adresi de değiştir.
2. `puzzles.js` içindeki `SORTDAY_START` tarihini yayın gününe çek.

## GitHub Pages'e yükleme (ücretsiz)

1. GitHub'da yeni bir **public** repo aç, örneğin `sortday`.
2. Bu klasördeki dosyaların hepsini reponun ana dizinine yükle ("Add file > Upload files").
3. Reponun **Settings > Pages** bölümünde "Source" olarak **Deploy from a branch**, branch olarak **main** ve **/(root)** seç, kaydet.
4. Bir iki dakika sonra site `https://KULLANICI-ADIN.github.io/sortday/` adresinde açılır.

## Kendi alan adın (AdSense için gerekli)

AdSense `github.io` adreslerini kabul etmiyor, bu yüzden bir alan adı lazım (yılda yaklaşık 10 dolar, örneğin Cloudflare, Namecheap ya da Porkbun).

1. Alan adını al.
2. Alan adı panelinde DNS kayıtlarını ekle: ana alan adı için GitHub'ın dört `A` kaydı (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153), `www` için `KULLANICI-ADIN.github.io` gösteren bir `CNAME` kaydı.
3. Reponun **Settings > Pages > Custom domain** kutusuna alan adını yaz ve kaydet. GitHub repoya kendisi bir `CNAME` dosyası ekler.
4. DNS oturunca aynı sayfada **Enforce HTTPS** kutusunu işaretle.
5. `index.html` içindeki `og:image` satırında `https://misutea16.github.io/sortday/og.png` yazıyor. Kendi alan adına geçince bunu `https://alanadin.com/og.png` yap, yoksa paylaşılan linklerde resim çıkmaz.

## AdSense

1. Site birkaç hafta yayında kalsın ve biraz ziyaretçi gelsin. Boş ya da yeni sitelerin reddedilmesi sık görülüyor.
2. AdSense hesabını aç ve siteyi ekle. Google sana bir `<script>` etiketi verir.
3. O etiketi `index.html` içinde `<!-- AdSense: ... -->` yazan satırın yerine yapıştır.
4. Ana dizine bir `ads.txt` dosyası ekle. İçeriğini AdSense paneli verir, şuna benzer: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
5. Onaydan sonra reklam birimi oluşturup kodunu `index.html` içindeki `<div class="ad" id="ad-slot"></div>` kutusunun içine koy. Kutu boşken sayfada görünmez.
6. Avrupa'dan gelen ziyaretçiler için AdSense panelinden Google'ın çerez onayı (CMP) mesajını aç.

## Yeni bulmaca eklemek

`puzzles.js` dizisinin sonuna aynı biçimde ekle. Beş öğe, küçükten büyüğe sıralı olmalı:

```js
{"q":"Sort by height, shortest first","it":[["İsim", sayı, "ekranda görünen değer"], ...]}
```

Liste bittiğinde baştan döner. 59 bulmaca yaklaşık iki ay yeter.

## Yeni bulmaca saati

Yeni bulmaca herkes için Orta Avrupa saatiyle gece 00:00'da gelir (Türkiye saatiyle 01:00 veya 02:00). Bu `game.js` içindeki `TZ="Europe/Berlin"` satırından gelir.

## Bulmacalar

`puzzles.js` içinde 136 bulmaca var. Her gün sıradaki bulmaca gelir, bitince baştan başlar. Yeni bulmacayı listenin **sonuna** ekle; araya eklemek geçmiş günlerin bulmacasını değiştirir. Her bulmacada 5 kart vardır ve kartlar doğru sırayla yazılır (ikinci sayı sıralama için kullanılır, sitede görünmez).
