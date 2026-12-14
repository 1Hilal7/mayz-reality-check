# MAYZ Reality Check v1.1.0 · C10 test raporu

## PASS · Node.js

- 50 benzersiz kimlik, 100 WebP dosyası, kaynak ve açıklama alanları. Orijinal 20 çift ve iki marka SVG’si önceki Git sürümüyle karşılaştırıldı.
- 10.000 turda yedi benzersiz soru, her turda 2/3/2 zorluk ve 2/1/1/2/1 kategori dağılımı, her soru için iki konumun da gözlenmesi. Eksik sanat veya kolay soru grubunda reddetme. Başlangıç 90 saniye, tümü doğru 700 puan, ikinci yanıt ve çift bitiş koruması, unvan eşlemesi.
- Kampüs kodları, kapalı yarışma, aynı oyun kimliğinin reddi, tek hediyenin rezervasyonu ve stok yokken ikinci rezervasyonun engellenmesi, çift teslim engeli. Kampüs ayrımı, süre ve bitiş eşitliği, açılmış yarışmayı kesinleştirme engeli, kesin sıra ve serbest oyun yalıtımı.
- Örnek v1 verisiyle geçiş, eski ve yeni kayıt ayrımı, JSON dönüşümü, çakışan yedek, aynı kod, negatif süre, yetersiz stok, geriye alınmış sayaç ve bozuk kesin sıra reddi. CSV formül önlemi ve ödül listesinde takma ad bulunmaması.

## PASS · Playwright

| Boyut | Google Chrome | WebKit |
|---|---|---|
| 1280×720 | PASS | PASS |
| 1366×768 | PASS | PASS |
| 1440×900 | PASS | PASS |
| 1920×1080 | PASS | PASS |

- İki motorda her boyutta tek kullanımlık izin, ödüllü tam puan, serbest yanlış yanıt ve süre aşımı, resim etiketleri, sekiz saniyelik otomatik ve Enter/düğme ile manuel geçiş, bilgi kartı süresinin düşülmemesi, son soru, yedi cevap incelemesi, kod, bekleyen hediye ve tek skor güncellemesi. Tekrarlı klavye ve ikinci tıklama denetlendi.
- Her motorda 100 oyun görseli ve iki SVG çözüldü. Eşlerin boyutları karşılaştırıldı. Dış istekler engellendi ve dış istek sayısının sıfır olduğu doğrulandı. Sayfa taşması, inceleme iç taşması, uzun podyum isimleri ve oyun alanı ölçüleri assertion ile denetlendi. Tam ekran her motorun son boyutunda 1920×1080 ile doğrulandı.
- Her motorda teslim, kapanış, kesinleştirme, sonuca kilit, üç CSV türü, JSON indirme ve geri yükleme, geçersiz yedek, geçmiş kayıtların korunması, deneme alanı temizliği, HTML enjeksiyonu, sayfa yenileme, depolama hatası uyarısı ve ödül mesajının bastırılması test edildi.
- İlk eşzamanlı koşuda Chrome yeniden yükleme sırasında ERR_SOCKET_NOT_CONNECTED verdi. WebKit geçti. Motorlar sırayla çalıştırıldığında tam test iki motorda da geçti. Son koşuda başarısız assertion yok.
- Ekran görüntüleri örneklenerek incelendi. Özellikle WebKit 1280×720 ve Chrome 1440×900 üzerinde ana ekran, iki mod, sanat, eğitim kartı, sonuç, yarışmacı kodu, hediye, inceleme, sıralama ve yönetim incelendi. Kesinleşmiş liste ve teslimler 1920×1080 görüntülerinde kontrol edildi. Yeni 30 çiftin küçük önizlemeleri karşılaştırıldı. Uzun yönetim tabloları iletişim kutusu içinde kayar.

## Fiziksel doğrulama kapsamı

Başsız tarayıcılar ve sanal saat kullanıldı. Gerçek Safari, fiziksel tam ekran davranışı, gün boyu açık kalma, gerçek ses çıkışı, cihazın uyuması, işletim sisteminin kısayol çakışmaları, gerçek disk kotası dolması ve fiziksel hediye teslimi denenmedi. Yazma hatası testte taklit edildi. Kullanıcı profiline ve gerçek skorlara erişilmedi. Test profilleri geçiciydi.
