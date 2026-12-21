import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Cinsiyetinizi seçin",
            text: "Formül kadın ve erkeklerde farklı ölçüler kullanır. Kadınlarda kalça çevresi de gerekir; erkeklerde isteğe bağlıdır.",
        },
        {
            title: "Boy ve kilonuzu girin",
            text: "Boyunuzu santimetre, kilonuzu kilogram cinsinden yazın. Kilo, yağ ve yağsız kütlenizi hesaplamak için kullanılır.",
        },
        {
            title: "Mezurayla ölçün",
            text: "Boyun çevrenizi âdem elmasının hemen altından, bel çevrenizi erkekseniz göbek deliği hizasından, kadınsanız belin en ince yerinden ölçün. Kalçayı en geniş yerinden ölçün.",
        },
        {
            title: "Sonuçları inceleyin",
            text: "Yağ oranınızı, kategorinizi, yağ ve yağsız kütlenizi, bel/boy ve bel/kalça oranlarınızı görün. Kategoriler tablosunda her aralığın sizin için hangi kiloya denk geldiğine bakın.",
        },
    ],
    faqs: [
        {
            question: "Vücut yağ oranı nasıl hesaplanır?",
            answer: "Bu araç, ABD Donanması'nın kullandığı Hodgdon-Beckett formülüyle çalışır. Erkeklerde bel ile boyun çevresi arasındaki fark, kadınlarda bel ve kalça toplamından boyun çevresinin çıkarılmasıyla bulunan değer, boyla birlikte logaritmik bir denkleme konur. Formül inç cinsinden tanımlandığı için ölçüleriniz önce inçe çevrilir.",
        },
        {
            question: "İdeal vücut yağ oranı kaç olmalı?",
            answer: "Amerikan Egzersiz Konseyi'nin sınıflandırmasına göre erkeklerde %14–17, kadınlarda %21–24 fit; erkeklerde %18–24, kadınlarda %25–31 ortalama kabul edilir. Erkeklerde %25, kadınlarda %32 ve üzeri obezite aralığıdır. Erkeklerde %2–5, kadınlarda %10–13 yaşam için gereken temel yağdır; bu düzeylerin uzun süre korunması önerilmez.",
        },
        {
            question: "Sonuç ne kadar doğru?",
            answer: "Mezura yöntemi, DEXA gibi laboratuvar ölçümlerine göre genellikle 3–4 puan sapabilir. Kaslı ve zayıf erkeklerde yağ oranını biraz düşük, kalça ölçüsü nedeniyle bazı kadınlarda biraz yüksek tahmin etme eğilimindedir. En önemli hata kaynağı ölçüm yeridir; aynı noktalardan, aynı saatte ölçüm alırsanız sonuçlarınızı zaman içinde güvenle karşılaştırabilirsiniz.",
        },
        {
            question: "Bu yöntem tartıdaki yağ ölçümünden daha mı iyi?",
            answer: "Evdeki yağ ölçer tartılar vücuttan zayıf bir elektrik akımı geçirir (biyoelektrik empedans). Sonuç; su tüketimi, terleme, yemek ve egzersiz zamanına göre aynı gün içinde birkaç puan değişebilir. Mezura ölçüleri bu etkenlerden daha az etkilenir; ikisini de kullanıyorsanız her zaman aynı koşullarda ölçüm almak en tutarlı yoldur.",
        },
        {
            question: "Yağsız kütle ve FFMI nedir?",
            answer: "Yağsız kütle; kas, kemik, organlar ve sudan oluşan, kilonuzun yağ dışındaki kısmıdır. FFMI (yağsız kütle indeksi), yağsız kütlenin boyun karesine bölünüp 1,80 m boya göre düzeltilmesiyle bulunur ve kas gelişimini boydan bağımsız karşılaştırmayı sağlar. Erkeklerde 18–20 ortalama, 20–22 atletik, 22–25 kaslı kabul edilir; 25, ilaç kullanmayan sporcularda gözlenen üst sınır olarak bilinir.",
        },
        {
            question: "Bel/boy ve bel/kalça oranları neyi gösterir?",
            answer: "İkisi de yağın karın bölgesinde toplanıp toplanmadığını gösterir; karın yağı kalp-damar hastalıkları ve tip 2 diyabet riskiyle yakından ilişkilidir. Bel çevrenizin boyunuzun yarısından az olması (oranın 0,5'in altında kalması) sağlıklı kabul edilir; 0,6 ve üzeri yüksek risktir. Dünya Sağlık Örgütü bel/kalça oranında kadınlarda 0,85, erkeklerde 0,90 ve üzerini artmış risk sayar.",
        },
        {
            question: "Yağ oranımı nasıl düşürebilirim?",
            answer: "Hedef kilo değil yağ kaybı olmalıdır: günlük kalori ihtiyacınızın biraz altında beslenmek, yeterli protein almak ve direnç antrenmanı yapmak kas kütlenizi korurken yağ kaybetmenizi sağlar. Haftada 0,25–0,5 kg gibi yavaş bir hız kas kaybını azaltır. İlerlemeyi yalnızca tartıyla değil, birkaç haftada bir bu ölçümleri tekrarlayarak izleyin.",
        },
        {
            question: "Girdiğim ölçüler kaydediliyor mu?",
            answer: "Hayır. Hesaplama tarayıcınızda yapılır; boy, kilo ve vücut ölçüleriniz hiçbir sunucuya gönderilmez ve saklanmaz.",
        },
    ],
};
