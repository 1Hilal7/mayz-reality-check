# MAYZ Reality Check 1.0.0 · 14 Aralık 2026

## PASS

- Node.js 26.12.1, tests/game.mjs. 10.000 yeni oyun nesnesi, beş benzersiz soru, 1/2/2 dağılımı, iki AI konumu, çift cevap ve çift bitiş engeli, boş hesabı, eksik havuz engeli. Puan, süre, bitiş eşitliği sırası ve kampüs filtresi. CSV formül önlemi ve geçersiz süre reddi.
- Playwright tests/browser.cjs, kurulu Google Chrome ve Playwright WebKit, başsız. 1280×720, 1366×768, 1440×900, 1920×1080. Her ikisinde dört tur ve bir süre aşımı. Dış ağ istekleri engelli, Python sunucusu açık. 40 WebP ve resmî SVG çözüldü.
- Enter, A/B, tekrarlı keydown ve cevap sonrası ikinci tıklama, dört doğru bir yanlış ile 400 puan, açıklamalar hariç yaklaşık 1 saniye, sanal saatle 60 saniye sınırı, sonuç ve inceleme. Anonim kayıt, aynı formun iki kere gönderilmesi, yeniden başlatma, görevli paneli, kampüs seçimi, skor temizleme onayı, CSV ve JSON indirme, bozuk şema reddi, yedekten geri yükleme ve yeniden yüklemede kalıcılık. HTML içeren test adı düz metin olarak gösterildi. Fullscreen API her iki motorda etkinleşti.
- Belge boyutlarında taşma raporlanmadı. Chrome 1280×720 ekran görüntülerinde giriş, yardım, oyun, yanlış yanıt, sonuç, inceleme, sıralama, dolu ilk 10 ve panelin üst bölümü görsel olarak incelendi. Uzun görevli paneli kendi içinde kayar. Test oyuncuları yalnızca geçici profilde oluşturuldu.

## FAIL ve yeniden test

İlk WebKit koşusunda yardım diyaloğu kapanır kapanmaz gönderilen Enter sonrasında sayaç bekleme testi zaman aşımına uğradı. Testte kapanış sonrası 150 ms bekleme ve gerçek zamanlı yoklama kullanıldığında geçti. Anında giriş için kök neden kesinleşmedi. Son koşuda başarısız test yok.

## Kapsam dışı

Gerçek Safari uygulaması, gün boyu fiziksel stant kullanımı, ekranın uykuya geçmesi, sesin duyulması, tarayıcı depolama kotasının dolması, istatistik silme ve işletim sistemine ayrılmış kısayollar ayrıca doğrulanmadı. 10.000 döngü tam gün tarayıcı testi değildir. Süreler sanal saatle ölçüldü. İlk yüklemenin engellendiği ayrı ağ gecikmesi testi yapılmadı.
