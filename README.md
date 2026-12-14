# MAYZ Reality Check — AI mı, Gerçek mi?

Marmara Yapay Zeka Kulübü · Zekâyı birlikte büyüt.

## Stantta çalıştırma

ZIP’i çıkarın. Python 3 kurulu bilgisayarda index.html dosyasının bulunduğu klasörde terminal açın.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[http://localhost:8000](http://localhost:8000) adresini açın. Terminal gün boyu açık kalsın. İnternet gerekmez. Dosyayı çift tıklamak ES modüllerini engelleyebilir. Sunucuyu kapatmak için Ctrl+C kullanın.

1. Normal tarayıcı profilinde tek sekme açın. Ctrl+Shift+M veya macOS’ta Command+Shift+M ile görevli panelini açın. Tarayıcı kısayolu yakalarsa diğer birleşimi deneyin. Panel yarışma sırasında kapalıdır. Kısayol güvenlik veya kimlik doğrulama sağlamaz.
2. 15 Aralık 2026 için Göztepe, 16 Aralık için Recep Tayyip Erdoğan Külliyesi seçin. Varsayılan Göztepe’dir. Seçim ve ses ayarı saklanır. Panelde ayar değişikliği bekleyen sonuç ekranını kapatır.
3. Sağ üstte tam ekranı açın. Esc ile çıkın. Wake Lock desteklenirse ekranın açık kalması istenir. Etkinlik öncesi uyku ayarını kontrol edin.
4. Enter ile başlayın. A sol, B sağ görseli seçer. Tıklamak da mümkündür. 60 saniye yalnızca yanıt sırasında işler. Doğru cevap 100 puan getirir. Açıklama 2,5 saniye sürer. Süre biterse kalan sorular boş sayılır.
5. Takma ad isteğe bağlıdır. Kişisel bilgi girmeyin. Boş alanla kaydedilen skor Anonim görünür. Kaydetmeden de inceleme yapılabilir. Yeni Yarışmacı ana ekranı temizler. Sıralamada puan, kısa süre ve erken bitiş önceliklidir.

## Veri yönetimi

Aynı cihaz, tarayıcı profili, adres ve port kullanıldığında skorlar localStorage içinde kalır. localhost ile 127.0.0.1 ayrı depolardır. Gizli mod, tarayıcı verisi temizliği veya profil değişimi kayba neden olabilir. Sekmeler arasında eşzamanlı yazma desteklenmez.

Her vardiya sonunda JSON yedekle ile tüm kayıtları indirin. JSON yükle şema denetiminden ve onaydan sonra mevcut verilerin üzerine yazar. Skor CSV yalnızca kaydedilmiş skorlar içindir. Yedekleri paylaşmayın. İstatistikler kaydedilmeyen oyunları da kapsar. Başarı hesabına boşlar dahildir. Sayılar benzersiz kişi sayısı değildir. Temizleme işlemleri ayrı ayrı onaylanır.

## Soru ekleme

assets/images içine aynı boyutta kare N r.webp ve N a.webp dosyalarını boşluksuz koyun (örn. 21r.webp fotoğraf, 21a.webp AI). js/questions.js dizisine benzersiz pozitif id, name, category, level (1 kolay, 2 orta, 3 zor), author ve url ekleyin. SOURCES.md içinde lisans ve üretim kaydını belgeleyin. Eski yedekler için mevcut kimlikleri koruyun. Zorluklar editoryal tahmindir. En az beş doğrulanmış çift gerekir.

## Geliştirme

Node.js 22.12+ ile `node tests/game.mjs`. Tarayıcı testi için Chrome kurulu olmalı. Proje kökünde `npm install --prefix .work playwright` ve `PLAYWRIGHT_BROWSERS_PATH=$PWD/.work/browsers .work/node_modules/.bin/playwright install webkit` çalıştırın. Yerel sunucu açıkken `PLAYWRIGHT_BROWSERS_PATH=$PWD/.work/browsers node tests/browser.cjs` çalıştırın. Test geçici tarayıcı profili kullanır. Dağıtım için `python3 scripts/package.py`.
