import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Temel bilgilerinizi girin",
            text: "Cinsiyetinizi seçin; yaşınızı, boyunuzu (cm) ve kilonuzu (kg) yazın. Yağ oranınızı biliyorsanız onu da ekleyebilirsiniz.",
        },
        {
            title: "Aktivite düzeyinizi seçin",
            text: "Gününüzün çoğunu nasıl geçirdiğinizi ve haftada kaç gün egzersiz yaptığınızı en iyi anlatan seçeneği işaretleyin. Kararsız kalırsanız daha düşük olanı seçin.",
        },
        {
            title: "Hedefinizi belirleyin",
            text: "Kilo vermek, korumak ya da almak isteyip istemediğinizi ve haftada ne kadar değişim hedeflediğinizi seçin.",
        },
        {
            title: "Sonuçları inceleyin",
            text: "Günlük kalori hedefinizi, bazal metabolizmanızı, makro besin dağılımınızı ve farklı hedeflerdeki kalori karşılıklarını görün. İsterseniz formülü değiştirip sonuçları karşılaştırın.",
        },
    ],
    faqs: [
        {
            question: "Günlük kalori ihtiyacı nasıl hesaplanır?",
            answer: "Önce vücudunuzun tam dinlenme hâlinde harcadığı enerji, yani bazal metabolizma hızı (BMR) bir formülle tahmin edilir. Bu değer aktivite düzeyinize karşılık gelen katsayıyla (1,2 ile 1,9 arası) çarpılınca günlük toplam enerji harcamanız (TDEE) bulunur. Kilonuzu korumak için almanız gereken kalori budur.",
        },
        {
            question: "Bazal metabolizma hızı (BMR) nedir?",
            answer: "BMR, hiç hareket etmeden yatarken vücudunuzun nefes alma, kalp atışı, vücut ısısını koruma gibi temel işler için harcadığı günlük enerjidir. Çoğu insanda günlük harcamanın yarısından fazlasını oluşturur. Kas kütlesi arttıkça yükselir, yaş ilerledikçe biraz düşer.",
        },
        {
            question: "Hangi formülü seçmeliyim?",
            answer: "Çoğu yetişkin için Mifflin-St Jeor en isabetli sonuçları veren formül olarak kabul edilir; varsayılan olarak bu kullanılır. Harris-Benedict daha eski bir formüldür ve genellikle biraz daha yüksek sonuç verir. Katch-McArdle yalnızca yağsız kütleye bakar; yağ oranınızı güvenilir bir yöntemle ölçtüyseniz, özellikle kaslı kişilerde daha doğru olabilir.",
        },
        {
            question: "Kilo vermek için ne kadar kalori almalıyım?",
            answer: "Yaklaşık olarak 1 kg vücut ağırlığı 7.700 kcal'ye karşılık gelir. Bu yüzden günde yaklaşık 550 kcal açık haftada 0,5 kg, 1.100 kcal açık haftada 1 kg kayıp anlamına gelir. Çoğu kişi için haftada 0,25–0,5 kg sürdürülebilir bir hızdır. Vücut zamanla uyum sağladığından gerçek kayıp hesaplanandan yavaş olabilir.",
        },
        {
            question: "Kalori ihtiyacımın altına ne kadar inebilirim?",
            answer: "Genel olarak kadınlarda günde 1.200, erkeklerde 1.500 kcal'nin altına doktor veya diyetisyen gözetimi olmadan inilmemesi önerilir. Hesaplayıcı bu sınırın ya da bazal metabolizmanızın altındaki hedeflerde sizi uyarır; sınırın altındaki hedeflerde makro dağılımını da bu sınır üzerinden gösterir. Çok düşük kalori kas kaybına, halsizliğe ve besin eksikliklerine yol açabilir.",
        },
        {
            question: "Makro besin dağılımı nasıl hesaplanıyor?",
            answer: "Protein kilonuza göre belirlenir: hareketsiz yaşamda kilo başına 1,2 g, egzersiz yapıyorsanız 1,6 g; kilo verirken kasları korumak için bunlara 0,4 g eklenir. Vücut kitle indeksiniz 25'in üzerindeyse, boyunuza göre VKİ 25'e karşılık gelen kilo kullanılır. Yağ, günlük kalorinin %30'u olarak ayrılır; kalan kalori karbonhidrata verilir. Lif için 1.000 kcal başına 14 g, su için kilo başına 30–35 ml alınır.",
        },
        {
            question: "Sonuçlar ne kadar doğru?",
            answer: "Tüm formüller nüfus ortalamalarına dayanan tahminlerdir; kişiden kişiye birkaç yüz kalori fark olabilir. En iyisi hesaplanan değerle 2–3 hafta beslenip kilonuzu takip etmek ve sonuca göre küçük ayarlamalar yapmaktır. Gebelik, emzirme, çocukluk dönemi ve bazı hastalıklarda ihtiyaçlar farklıdır; bu durumlarda bir sağlık uzmanına danışın.",
        },
        {
            question: "Girdiğim bilgiler kaydediliyor mu?",
            answer: "Hayır. Hesaplama tarayıcınızda yapılır; yaş, boy, kilo ve diğer bilgileriniz hiçbir sunucuya gönderilmez ve saklanmaz.",
        },
    ],
};
