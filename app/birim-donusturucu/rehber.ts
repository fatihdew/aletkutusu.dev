import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Birim türünü seçin",
            text: "Uzunluk, ağırlık, sıcaklık, alan, hacim, hız, zaman, veri, basınç ve enerji arasından dönüştürmek istediğiniz türü seçin.",
        },
        {
            title: "Değeri ve birimleri girin",
            text: "Değeri yazın, ardından kaynak ve hedef birimi seçin. Ondalık ayırıcı olarak virgül veya nokta kullanabilirsiniz.",
        },
        {
            title: "Sonucu okuyun",
            text: "Sonuç siz yazdıkça hesaplanır. Ok düğmesiyle birimlerin yerini değiştirebilir, sonucu tek tıkla kopyalayabilirsiniz.",
        },
        {
            title: "Diğer birimlere bakın",
            text: "Alttaki listede değerinizin o türdeki tüm birimlerdeki karşılığını görün. Bir birime tıkladığınızda sonuç o birime geçer.",
        },
    ],
    faqs: [
        {
            question: "1 inç kaç santimetredir?",
            answer: "1 inç tam olarak 2,54 santimetredir; bu değer 1959'da uluslararası bir anlaşmayla sabitlenmiştir. Ters yönde 1 santimetre yaklaşık 0,3937 inçtir.",
        },
        {
            question: "Santigrat Fahrenhayta nasıl çevrilir?",
            answer: "°F = °C × 9/5 + 32 formülü kullanılır; örneğin 25 °C, 77 °F'dir. Ters yönde °C = (°F − 32) × 5/9 formülü geçerlidir. İki ölçek −40 derecede eşitlenir.",
        },
        {
            question: "1 dönüm kaç metrekaredir?",
            answer: "Türkiye'de 1 dönüm resmî olarak 1.000 m²'dir ve 1 dekarla aynı büyüklüktedir. 1 hektar 10 dönüm, yani 10.000 m² eder. Bazı yörelerde hâlâ anılan eski dönüm ise yaklaşık 919 m²'dir.",
        },
        {
            question: "1 TB'lık disk bilgisayarımda neden daha küçük görünüyor?",
            answer: "Üreticiler 1 TB'ı 1.000.000.000.000 bayt olarak hesaplar. Windows ise boyutları 1.024'ün katlarıyla (TiB, GiB) hesaplayıp \"TB\" ve \"GB\" diye gösterir. Bu yüzden 1 TB'lık bir disk Windows'ta yaklaşık 931 GB görünür.",
        },
        {
            question: "Kalori ile kilokalori arasındaki fark nedir?",
            answer: "1 kilokalori 1.000 kaloriye, yani 4,184 kilojule eşittir. Besin etiketlerinde \"kalori\" diye yazan değer aslında kilokaloridir (kcal).",
        },
        {
            question: "Bar ve psi arasında nasıl dönüşüm yapılır?",
            answer: "1 bar yaklaşık 14,504 psi, 1 psi ise yaklaşık 0,0689 bardır. Örneğin araç lastikleri için sık önerilen 2,2 bar yaklaşık 32 psi eder.",
        },
    ],
};
