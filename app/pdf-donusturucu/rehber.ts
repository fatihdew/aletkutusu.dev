import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Dosyalarınızı ekleyin",
            text: "Word, PowerPoint, Excel belgelerinizi veya görsellerinizi sürükleyip bırakın ya da \"Dosya seç\" ile seçin. Birden fazla dosyayı aynı anda ekleyebilirsiniz.",
        },
        {
            title: "Belgeler kendiliğinden dönüştürülür",
            text: "Ofis belgeleri eklendiği anda sırayla PDF'e çevrilir. İlk kullanımda dönüştürme motoru bir kez indirilir; sonraki belgeler saniyeler içinde hazır olur.",
        },
        {
            title: "Görselleri düzenleyin",
            text: "Görsellerin sırasını oklarla değiştirin, sayfa boyutunu ve kenar boşluğunu seçin. Hepsini tek PDF'te birleştirebilir veya her birini ayrı PDF yapabilirsiniz.",
        },
        {
            title: "PDF'leri indirin",
            text: "Hazır olan her dosyayı \"İndir\" ile kaydedin ya da birden fazla dosyayı tek seferde ZIP olarak indirin.",
        },
    ],
    faqs: [
        {
            question: "Hangi dosya biçimleri PDF'e dönüştürülebilir?",
            answer: "Word (DOCX, DOC, ODT, RTF), PowerPoint (PPTX, PPT, PPSX, ODP), Excel (XLSX, XLS, ODS, CSV), düz metin (TXT), HTML ve JPG, PNG, WEBP, GIF, BMP, AVIF, SVG gibi görsel biçimleri desteklenir.",
        },
        {
            question: "Dosyalarım bir sunucuya yükleniyor mu?",
            answer: "Hayır. Dönüştürme tamamen tarayıcınızda yapılır; belgeleriniz ve görselleriniz cihazınızdan çıkmaz. Ofis belgeleri için yalnızca dönüştürme motoru (LibreOffice'in tarayıcı sürümü) internetten indirilir, dosyalarınız hiçbir yere gönderilmez.",
        },
        {
            question: "İlk dönüştürme neden uzun sürüyor?",
            answer: "Word, PowerPoint ve Excel belgeleri, tarayıcıda çalışan LibreOffice ile dönüştürülür. Bu motor ilk kullanımda bir kez indirilir (yaklaşık 55 MB); bağlantınıza göre birkaç saniye ile birkaç dakika sürebilir. Sonraki dönüştürmeler çok daha hızlıdır.",
        },
        {
            question: "PowerPoint slaytlarım PDF'te aynı görünür mü?",
            answer: "Slayt düzeni, renkler, şekiller, tablolar ve grafikler büyük ölçüde korunur. Sunumda bilgisayarınıza özel bir yazı tipi kullanıldıysa benzer bir yazı tipiyle değiştirilebilir; bu da metin satırlarında küçük kaymalara yol açabilir. Animasyonlar ve videolar PDF'e aktarılmaz.",
        },
        {
            question: "Büyük dosyaları dönüştürebilir miyim?",
            answer: "Evet. Dönüştürme motoru tarayıcıda sınırlı bir bellekle çalıştığı için, çok sayıda yüksek çözünürlüklü fotoğraf içeren belgelerde bu fotoğraflar dönüştürmeden önce küçültülür. Görseller ekranda ve baskıda net kalacak bir çözünürlükte tutulur, sayfa düzeni değişmez ve küçültme yapıldığında dosyanın yanında belirtilir. Hareketli GIF'ler PDF'te zaten durağan göründüğü için yalnızca ilk kareleri kullanılır. Bir dosya yine de belleğe sığmazsa bunu açıklayan bir uyarı görürsünüz.",
        },
        {
            question: "Parola korumalı belgeleri dönüştürebilir miyim?",
            answer: "Hayır. Parola korumalı veya bozuk belgeler açılamaz; bu durumda dosyanın yanında bir hata mesajı görürsünüz. Belgenin parolasını kaldırıp yeniden deneyebilirsiniz.",
        },
        {
            question: "Telefonda kullanabilir miyim?",
            answer: "Görseller her cihazda hızla dönüştürülür. Ofis belgelerini dönüştüren motor çok bellek kullandığı için bilgisayarda en iyi sonucu verir; güncel telefonlarda da çalışabilir ama yavaş olabilir.",
        },
    ],
};
