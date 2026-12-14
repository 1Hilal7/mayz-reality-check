# MAYZ • Stant görevlisi kılavuzu

## Sabah kurulumu

1. ZIP dosyasını bir klasöre çıkarın. Python 3 yüklü bilgisayarda bu klasörde Terminal’i açın. Aşağıdaki satırı yapıştırıp Enter’a basın.

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

2. Terminal açık kalsın. Chrome’da [http://localhost:8000](http://localhost:8000) adresini açın. İnternet gerekmez. Tek bilgisayar, tek sekme, aynı normal tarayıcı profili ve aynı adresle devam edin. Gizli pencere kullanmayın.
3. Sağ üstten tam ekranı açın. Çıkmak için Esc kullanın. Uyku ve güç ayarlarını kontrol edin.
4. Ana ekrandayken **Ctrl + Shift + M** veya **⌘ + Shift + M** ile görevli panelini açın. Kısayol kimlik doğrulamaz. Bilgisayarı gözetimsiz bırakmayın. Tarayıcı kısayolu kendi menüsüne ayırdıysa diğer birleşimi deneyin.
5. **Etkinlik → Deneme alanına geç** ile prova yapın. Üstte DENEME yazısını kontrol edin. Buradaki stok ve skorlar gerçek etkinlikten ayrıdır. İsterseniz **Veri → Denemeleri temizle** ile silin. **Etkinlik → Gerçek etkinliğe dön** ile çıkın. Sayfa yenilenince gerçek alan açılır.

## Yarışmayı hazırlama

- Etkinlik bölümünde 15 Aralık 2026 için **Göztepe**, 16 Aralık 2026 için **Recep Tayyip Erdoğan Külliyesi** seçin. İki kampüsün yarışması, kazanan sayısı, kodları ve hediyeleri ayrıdır.
- **Ödüller** bölümünde gün sonunda kaç kişiye ödül verileceğini yazın. Başlangıç değeri 3’tür. **Anlık ödül** başlangıçta kapalıdır. Açacaksanız eşiği (varsayılan 700) ve o kampüse ayrılan toplam hediye sayısını girin. **Uygula** düğmesine basın. Stok alanına kalan adedi yazmayın. Teslim edilenleri de içeren toplamı yazın.
- **Etkinlik → Ödüllü yarışmayı aç** düğmesine basın. Paneli kapatın. Ana ekrandaki altın düğme yarışmayı kapatana kadar etkin kalır. Sayfayı yenilemek bu ayarı değiştirmez. Serbest oyun ve ses ayarlarını da burada değiştirebilirsiniz.

## Her katılımcıda

1. Bu kişinin daha önce ödüllü oynayıp oynamadığını görevli olarak kontrol edin. Uygulamada hesap veya kimlik kontrolü yoktur. Sadece ilk ödüllü oyun geçerlidir. Tekrar oynamak isteyenleri **Serbest Oyna** düğmesine yönlendirin.
2. İlk katılımda ana ekrandan **Ödüllü Yarışma** düğmesini seçin veya Enter’a basın. Her yarışmacı için paneli açmanız gerekmez. Açık yarışmada Enter ödüllü oyunu başlatır. Tekrar oynayanlar için doğrudan **Serbest Oyna** düğmesini kullanın.
3. Katılımcı AI görselini bulur. Soldaki için A, sağdaki için B veya doğrudan tıklama kullanılır. Yedi soruda toplam 90 saniye vardır. Her doğru 100 puandır. Bilgi kartında sayaç durur. Enter ilerletir. Kart sekiz saniye sonra kendiliğinden kapanır.
4. Ödüllü sonuç otomatik kaydedilir. Katılımcıya **yarışmacı kodunu** not ettirin. Takma ad isteğe bağlıdır. Kod ve geçici sıra görünmüyorsa veya kayıt hatası varsa yeni oyuna geçmeyin. Uyarıyı kapatın, depolama iznini ve boş alanı kontrol edip **Tekrar dene** düğmesini kullanın. Başarısız kayıt için ödül vaat etmeyin. Tarayıcı verilerini silmeyin.
5. Katılımcı isterse cevapları ve kaynakları inceleyebilir. Ardından **Yeni Yarışmacı** düğmesine basın. Serbest skor kaydı isteğe bağlıdır. Serbest oyunda ödül yoktur.

## Anlık hediye teslimi

- Önce aktif kampüsü kontrol edin. **Ödüller** bölümünde kodu eksiksiz arayın. Aynı satırdaki kodu kontrol edin. Anlık sütununda **Teslim et** varsa hediye ayrılmıştır. Ürünü verirken düğmeye basıp onaylayın. Durum **Verildi** olmalıdır. Aynı kod için ikinci kez vermeyin.
- Kalan stok, henüz fiziksel olarak verilmemiş hediyelerdir. Kullanılabilir stoktan bekleyen teslimler de düşülür. Anlık ödülü kapatmak eski rezervasyonları kaldırmaz. Gün sonu ödülü ayrı takip edilir.
- Kod, kimlik belgesi değildir. Ödülü isteyen kişinin hakkını görevli doğrular. Uygulamaya iletişim bilgisi yazmayın. Katılımcı isterse koduyla birlikte iletişim bilgisi ayrı ve erişimi sınırlı bir listede, açık izniyle tutulabilir. Yalnızca ödül bildirimi için kullanın ve ödül tesliminden sonra silin.

## Gün sonu

1. **Veri → JSON yedekle** ile ilk yedeği alın. Bu işlemi vardiya değişimlerinde de tekrarlayın. İndirilen dosyaları güvenli bir konuma taşıyın.
2. Kampüsü kontrol edin. **Etkinlik → Ödüllü yarışmayı kapat** ile kapatıp onaylayın. Ödüllü düğme pasifleşir. Serbest oyun açıksa kullanılabilir. Kesinleştirmeden önce gerekirse tekrar açabilirsiniz.
3. **Ödüller** bölümünde sıralamayı ve ödül sayısını kontrol edin. Yüksek puan, kısa yanıt süresi ve erken bitiş sırasıyla önceliklidir. Gün içindeki sıra geçicidir.
4. **Etkinlik → Kazananları kesinleştir** ile son kez onaylayın. Bu kampüs artık tekrar açılamaz. Diğer kampüs ve serbest oyun etkilenmez.
5. **Veri → Kazanan CSV** ile kazananları çıkarın. **Ödüllü CSV** tüm kampüs sırasını verir. İkisi de yalnızca seçili kampüsü içerir ve takma ad içermez. Genel sıralamayı ödül dağıtımında kullanmayın.
6. **Ödüller** bölümünde kodu arayın. Gün sonu sütununda **Kazanan · Teslim et** düğmesiyle teslimi onaylayın. Her teslimden sonra JSON yedeğini güncelleyin. Gün bittiğinde terminalde Ctrl+C ile sunucuyu kapatın.

## Geri yükleme

Önce mevcut verileri yedekleyin. Aynı alanda **Veri → JSON geri yükle** ile son sağlam JSON dosyasını seçin ve onaylayın. CSV yedek değildir. Eski bir yedek yeni ödül kayıtlarıyla çakışırsa yükleme reddedilir. Tek bilgisayarda devam edin. Bağımsız bilgisayarlarda üretilen kodlar çakışabilir.
