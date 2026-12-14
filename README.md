# MAYZ Reality Check v1.1.1 — Stand Competition Edition

**AI mı, Gerçek mi?** · Marmara Yapay Zeka Kulübü · Öğren · Paylaş · Üret

## Başlatma

ZIP’i çıkarın. Python 3 kurulu bilgisayarda index.html dosyasının bulunduğu klasörde çalıştırın.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[http://localhost:8000](http://localhost:8000) adresini açın. Terminal açık kalmalıdır. ES modülleri için HTTP gerekir. İnternet bağlantısı, API anahtarı veya kurulum paketi gerekmez. Sunucuyu Ctrl+C ile durdurun. Tam ekran için sağ üstteki düğmeyi kullanın. Desteklenen tarayıcılarda ekranın açık kalması istenir.

[Stant görevlisi kılavuzu](STAND_GUIDE.md) · [Kaynaklar ve lisanslar](SOURCES.md) · [Test kapsamı](TEST_REPORT.md)

## Oyun

7 soru, 90 saniye, doğru başına 100 puan. Yanlış ve boş cevaplar 0 puan. Süre her çift çözümlendikten sonra başlar ve sekiz saniyelik bilgi kartında durur. A soldaki, B sağdaki görseli seçer. Enter ile ana ekrandan oyun başlatılır veya bilgi kartı geçilir. Sonuçlarda her sorunun kaynakları incelenebilir. İşlenmiş teleskop görüntüleri gerçek gözlem verisidir. Sanat sorularında dijital röprodüksiyonlar kullanılır.

| Seçim grubu | Kolay | Orta | Zor | Tur başına |
|---|---:|---:|---:|---:|
| Sanat | 3 | 4 | 3 | 2 |
| Tarih | 1 | 2 | 2 | 1 |
| Bilim ve teknoloji | 3 | 4 | 2 | 1 |
| Doğa, hayvan, portre | 0 | 3 | 4 | 2 |
| Diğer | 4 | 8 | 7 | 1 |
| **Toplam** | **11** | **21** | **18** | **7** |

Her turda 2 kolay, 3 orta ve 2 zor soru seçilir. Zorluklar editoryal değerlendirmedir. Seçim algoritması rastgele sıraladığı kategori ve zorluk gruplarında geri izleme ile kotaları birlikte sağlar. Uygun dağılım yoksa yarışma başlamaz. Soru sırası karıştırılır. AI görselinin tarafı her soru için bağımsız seçilir. Tüm geçerli kombinasyonların eşit olasılıkta olduğu varsayılmaz.

## Modlar ve ödüller

Ctrl+Shift+M veya macOS’ta Command+Shift+M ile oyun dışında paneli açın. Bu kısayol kimlik doğrulaması veya güvenlik sağlamaz. Hesap yoktur. Aynı kişinin ödül için tekrar oynamamasını görevli kontrol eder. Aktif kampüste yarışmayı bir kez açmak yeterlidir. Ödüllü Yarışma düğmesi kapanışa kadar etkin kalır. Ana ekranda Enter açıkken ödüllü oyunu, kapalıyken etkinse serbest oyunu başlatır. Serbest oyun ödül sırasına girmez. Ödüllü oyunun skoru ve varsa rezervasyonu tek kayıtla saklanır. İsteğe bağlı takma ad aynı sonucu günceller.

Puan azalan, yanıt süresi ve tamamlanma zamanı artan sırada değerlendirilir. Göztepe (15 Aralık 2026) ile RTE Külliyesi (16 Aralık 2026) ayrı yönetilir. Anlık ödül varsayılan olarak kapalı, eşik 700, stok sıfırdır. Bir kampüste ayrılan her hediye kullanılabilir stoktan, teslim edilen her hediye fiziksel stoktan düşer. Gün sonu listesi varsayılan ilk 3 kişidir. Kesinleştirme sıralı kodları ve ödül sayısını kilitler. Daha sonra yalnız teslim durumları güncellenebilir.

## Kayıt ve yedekleme

**Tek cihaz, tek sekme, aynı normal tarayıcı profili, aynı adres ve port** kullanın. localhost ve 127.0.0.1 ayrı depolardır. Gizli pencere, profil değişimi veya depoyu temizlemek erişim kaybına neden olabilir. Ayrı stantlar arasında senkronizasyon yoktur. Güncel JSON yedeği olmadan tarayıcı verilerini silmeyin.

- mayz.v1 salt okunur kalır. İlk açılışta eski kampüs, ses, skorlar ve istatistikler belleğe alınır. İlk başarılı değişiklikte mayz.v2 yazılır. 500 puanlık sonuçlar Geçmiş sürüm filtresindedir.
- Şema 2, events içinde her kampüsün ayarlarını, kod sayacını, kesin sıralamasını ve teslimlerini saklar. scores yeni sonuçları, stats tüm tamamlanan oyunların anonim soru sonuçlarını içerir. Negatif soru kimliği yanlış veya boş anlamına gelir. legacy eski kayıtları saklar. Deneme alanı mayz.trial.v2 kullanır.
- Veri bölümünden JSON yedeği indirin. Geri yükleme seçili alanın verilerini onayla değiştirir. Mevcut ödül kayıtlarıyla çakışan yedekler, teslimleri geri alan değişiklikler ve bozuk şemalar reddedilir. Yerel kod sayaçları geriye alınmaz. Mevcut eski kayıtlar korunur. Yeni bir bilgisayarda yalnız geri yüklenen en güncel yedekteki bilgi bilinebilir.
- Skor CSV iki yeni modun kayıtlarını içerir. Ödüllü CSV ve Kazanan CSV aktif kampüs içindir, takma ad içermez. Anlık ödül ve şampiyonluk teslimleri ayrı sütunlardadır. CSV dosyası yedek değildir.
- Skor temizliği serbest skorlarla sınırlıdır. İstatistik temizliği aktif sürümün analiz geçmişini sıfırlar. Ödül defteri korunur. Eşzamanlı kullanım desteklenmez. Depolama hatasında kayıt uyarısı ve sonuçta yeniden deneme seçeneği vardır.

## Bakım ve paketleme

Kurallar js/config.js, seçim ve sayaç js/game.js, ödül işlemleri js/prizes.js, veri denetimleri js/storage.js içindedir. Yeni soru için js/questions.js dizisine benzersiz pozitif id ile name, category, level, author, url, detail, fact ve license ekleyin. Seçim grubunu kontrol edin. Örneğin 51r.webp doğrulanmış görsel, 51a.webp AI eşidir. İkisini aynı piksel ölçüsünde assets/images içine koyun. Sanat eserini kırpmayın. Kaynak ve üretim bilgisini SOURCES.md içinde belgeleyin. Eski kimlikleri değiştirmeyin. Havuz ve kural değişikliklerinde test beklentilerini ve veri uyumluluğunu gözden geçirin.

Geliştirme deposunda Node.js 22.12+ ile `node tests/game.mjs` çalıştırın. Tarayıcı testleri için Chrome kurulu olmalıdır. Playwright araçlarını yalnızca geliştirme sırasında kurun.

```sh
npm install --prefix .work playwright
PLAYWRIGHT_BROWSERS_PATH=$PWD/.work/browsers .work/node_modules/.bin/playwright install webkit
PLAYWRIGHT_BROWSERS_PATH=$PWD/.work/browsers node tests/browser.cjs
python3 scripts/package.py
```

Tarayıcı testi yerel sunucuyu ve yeni profilleri kullanır. Dağıtım paketi dist/MAYZ-Reality-Check-v1.1.1.zip konumuna oluşturulur.
