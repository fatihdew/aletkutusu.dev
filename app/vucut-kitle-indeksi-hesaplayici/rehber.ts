import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Boyunuzu girin",
            text: "Boyunuzu santimetre cinsinden yazın, örneğin 172.",
        },
        {
            title: "Kilonuzu girin",
            text: "Kilonuzu kilogram cinsinden yazın. Ondalıklı değer de girebilirsiniz, örneğin 68,5.",
        },
        {
            title: "Sonucu inceleyin",
            text: "VKİ değeriniz siz yazdıkça hesaplanır. Sonucunuzun hangi kategoriye girdiğini ve göstergedeki yerini görün.",
        },
        {
            title: "Normal kilo aralığına bakın",
            text: "Boyunuz için normal VKİ aralığına (18,5–24,9) karşılık gelen kilo aralığını ve bu aralığa göre nerede olduğunuzu görün.",
        },
    ],
    faqs: [
        {
            question: "Vücut kitle indeksi nasıl hesaplanır?",
            answer: "VKİ, kilonuzun (kg) boyunuzun metre cinsinden karesine bölünmesiyle bulunur: VKİ = kilo ÷ boy². Örneğin 1,75 m boyunda ve 70 kg ağırlığındaki bir kişinin VKİ'si 70 ÷ (1,75 × 1,75) ≈ 22,9'dur.",
        },
        {
            question: "Normal VKİ değeri kaçtır?",
            answer: "Dünya Sağlık Örgütü'ne göre yetişkinlerde 18,5–24,9 arası normal kabul edilir. 18,5'in altı zayıf, 25–29,9 fazla kilolu, 30 ve üzeri obez olarak sınıflandırılır. Obezite de 30–34,9, 35–39,9 ve 40 ve üzeri olmak üzere üç dereceye ayrılır.",
        },
        {
            question: "Boyuma göre normal kilo aralığı nasıl hesaplanıyor?",
            answer: "Boyunuzun metre cinsinden karesi, normal VKİ aralığının alt (18,5) ve üst (24,9) sınırlarıyla çarpılır. Örneğin 1,70 m boyunda biri için normal kilo aralığı yaklaşık 53,5–72,0 kg'dır.",
        },
        {
            question: "VKİ'nin sınırlamaları nelerdir?",
            answer: "VKİ kas ve yağ kütlesini ayırt etmez; kaslı sporcularda yüksek, kas kaybı olan yaşlılarda düşük çıkabilir. Yağın vücuttaki dağılımını, cinsiyet ve etnik köken farklarını da hesaba katmaz. Bu yüzden bel çevresi gibi ölçümlerle birlikte değerlendirilmesi önerilir. VKİ bir tarama ölçüsüdür, tanı koymaz.",
        },
        {
            question: "Çocuklar ve gebeler bu hesaplayıcıyı kullanabilir mi?",
            answer: "Hayır. 18 yaşından küçüklerde VKİ, yaşa ve cinsiyete göre hazırlanmış büyüme eğrileriyle (persentillerle) değerlendirilir. Gebelikte de kilo değişimi farklı ölçütlerle izlenir. Bu hesaplayıcı 18 yaş ve üzeri yetişkinler içindir.",
        },
        {
            question: "Girdiğim boy ve kilo bilgileri kaydediliyor mu?",
            answer: "Hayır. Hesaplama tarayıcınızda yapılır; boy ve kilo bilgileriniz hiçbir sunucuya gönderilmez ve saklanmaz.",
        },
    ],
};
