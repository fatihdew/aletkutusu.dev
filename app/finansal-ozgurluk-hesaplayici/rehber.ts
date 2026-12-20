import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Yaşınızı ve hedefinizi girin",
            text: "Güncel yaşınızı yazın. Belirli bir emeklilik yaşı hedefliyorsanız onu da ekleyin.",
        },
        {
            title: "Gelir, gider ve birikimlerinizi ekleyin",
            text: "Mevcut birikiminizi, aylık net gelirinizi, zorunlu giderlerinizi ve varsa ek tasarrufunuzu girin. Barista FIRE için yarı zamanlı gelir beklentinizi de yazabilirsiniz.",
        },
        {
            title: "Ekonomik varsayımları belirleyin",
            text: "Beklediğiniz yıllık getiriyi ve enflasyonu girin, ardından güvenli çekim oranını (%3, %3,5, %4 veya %5) seçin.",
        },
        {
            title: "Sonuçları inceleyin",
            text: "Tahmini FIRE tarihini, gereken sermayeyi, birikim grafiğini, duyarlılık analizini ve dört FIRE senaryosunu karşılaştırın.",
        },
    ],
    faqs: [
        {
            question: "FIRE nedir?",
            answer: "FIRE, İngilizce \"Financial Independence, Retire Early\" (finansal bağımsızlık, erken emeklilik) ifadesinin kısaltmasıdır. Yatırımlarınızın getirisinin yaşam giderlerinizi karşıladığı ve çalışmanın zorunluluk olmaktan çıktığı noktayı hedefler.",
        },
        {
            question: "Gereken sermaye nasıl hesaplanır?",
            answer: "Yıllık gideriniz, seçtiğiniz güvenli çekim oranına bölünür. Örneğin aylık 40.000 ₺ gider yıllık 480.000 ₺ eder; %4 çekim oranıyla hedef sermaye 12.000.000 ₺ olur.",
        },
        {
            question: "%4 kuralı Türkiye için uygun mu?",
            answer: "%4 kuralı, geçmiş ABD piyasa verileriyle yaklaşık 30 yıllık emeklilik dönemi için yapılan çalışmalara dayanır. Yüksek ve değişken enflasyon, kur riski ve getiri belirsizliği nedeniyle %3 veya %3,5 gibi daha muhafazakâr oranları da karşılaştırmanız önerilir.",
        },
        {
            question: "Reel getiri nedir, neden önemlidir?",
            answer: "Reel getiri, enflasyondan arındırılmış getiridir ve paranızın satın alma gücünün ne kadar arttığını gösterir. Araç bunu (1 + nominal getiri) / (1 + enflasyon) − 1 formülüyle hesaplar. Örneğin %40 nominal getiri ve %30 enflasyonla reel getiri yaklaşık %7,7'dir.",
        },
        {
            question: "Lean, Coast, Barista ve Fat FIRE arasındaki fark nedir?",
            answer: "Lean FIRE, giderlerinizin %75'iyle sade bir yaşamı; Fat FIRE ise giderlerinizin 1,75 katıyla daha konforlu bir yaşamı hedefler. Barista FIRE'da yarı zamanlı bir gelir giderlerin bir kısmını karşılar. Coast FIRE'da bugünkü birikiminiz yeni katkı olmadan hedef yaşınıza kadar büyüyerek yeterli sermayeye ulaşır.",
        },
        {
            question: "Sonuçlar yatırım tavsiyesi mi?",
            answer: "Hayır. Sonuçlar eğitim amaçlı tahminlerdir; vergi, fon gideri ve işlem maliyetleri hesaba katılmaz. Girdiğiniz bilgiler yalnızca tarayıcınızda hesaplanır ve hiçbir yere gönderilmez.",
        },
    ],
};
