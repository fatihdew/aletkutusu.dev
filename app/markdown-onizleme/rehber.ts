import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Markdown metninizi yazın",
            text: "Sol taraftaki editöre yazın ya da hazır bir metni yapıştırın. İlk açılışta, sözdizimini gösteren bir örnek belge yüklüdür.",
        },
        {
            title: "Araç çubuğunu kullanın",
            text: "Başlık, kalın, liste, bağlantı, tablo gibi biçimleri düğmelerle ekleyin. Ctrl+B, Ctrl+I ve Ctrl+K kısayolları da çalışır; Ctrl+Z ile geri alabilirsiniz.",
        },
        {
            title: "Önizlemeyi kontrol edin",
            text: "Sağdaki önizleme siz yazdıkça güncellenir. Görünümü yalnızca editör, bölünmüş ekran veya yalnızca önizleme olarak değiştirebilirsiniz.",
        },
        {
            title: "Sonucu dışa aktarın",
            text: "Markdown metnini veya oluşan HTML kodunu kopyalayın, ya da belgeyi .md veya .html dosyası olarak indirin.",
        },
    ],
    faqs: [
        {
            question: "Markdown nedir?",
            answer: "Markdown, düz metne birkaç işaret ekleyerek biçimlendirme yapmanızı sağlayan bir yazım dilidir. Örneğin **metin** kalın, # Başlık ise başlık olarak görünür. README dosyalarında, belgelerde, bloglarda ve not uygulamalarında yaygın olarak kullanılır.",
        },
        {
            question: "Hangi Markdown sözdizimi destekleniyor?",
            answer: "Standart CommonMark sözdiziminin yanında GitHub'ın kullandığı GFM eklentileri de desteklenir: tablolar, görev listeleri, üstü çizili yazı ve kendiliğinden bağlantıya dönüşen adresler.",
        },
        {
            question: "Markdown içine HTML yazabilir miyim?",
            answer: "Güvenlik için önizleme, Markdown içindeki ham HTML etiketlerini çalıştırmaz ve düz metin olarak gösterir. Böylece yapıştırılan bir metindeki betikler tarayıcınızda çalışamaz.",
        },
        {
            question: "Yazdığım metin kaybolur mu?",
            answer: "Hayır. Metniniz yazdıkça tarayıcınızın yerel depolamasına kaydedilir; sayfayı yenilediğinizde veya daha sonra döndüğünüzde kaldığınız yerden devam edersiniz. Tarayıcı verilerini temizlerseniz taslak da silinir.",
        },
        {
            question: "Metnim bir sunucuya gönderiliyor mu?",
            answer: "Hayır. Markdown tamamen tarayıcınızda işlenir ve önizlenir. Metniniz yalnızca kendi cihazınızda saklanır; hiçbir sunucuya gönderilmez.",
        },
        {
            question: "Markdown'ı HTML'ye nasıl çeviririm?",
            answer: "Metninizi yazdıktan sonra \"HTML'yi kopyala\" düğmesiyle oluşan HTML kodunu panoya alabilir ya da \".html indir\" ile temel stilleri içeren tek bir HTML dosyası indirebilirsiniz.",
        },
    ],
};
