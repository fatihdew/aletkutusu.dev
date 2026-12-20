import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Uzunluğu seçin",
            text: "Kaydırıcıyla veya artı-eksi düğmeleriyle 4 ile 128 karakter arasında bir uzunluk belirleyin. Çoğu hesap için en az 16 karakter önerilir.",
        },
        {
            title: "Karakter türlerini belirleyin",
            text: "Büyük harf, küçük harf, rakam ve sembollerden kullanmak istediklerinizi seçin. Seçtiğiniz her türden en az bir karakter şifrede mutlaka yer alır.",
        },
        {
            title: "Gücü kontrol edin",
            text: "Güç göstergesi, entropi ve tahmini kırılma süresi şifrenin tahmin edilmeye ne kadar dayanıklı olduğunu gösterir. Ayar değiştirdiğinizde şifre yeniden oluşturulur.",
        },
        {
            title: "Kopyalayın ve saklayın",
            text: "Şifreyi tek tıkla kopyalayın ve bir parola yöneticisine kaydedin. Beğenmezseniz yeni şifre düğmesiyle başka bir tane oluşturun.",
        },
    ],
    faqs: [
        {
            question: "Şifreler gerçekten rastgele mi oluşturuluyor?",
            answer: "Evet. Şifreler tarayıcınızın kriptografik olarak güvenli rastgele sayı üreteciyle (Web Crypto API) oluşturulur. Math.random gibi tahmin edilebilir yöntemler kullanılmaz ve her karakter seçilen havuzdan eşit olasılıkla seçilir.",
        },
        {
            question: "Oluşturulan şifreler bir yere kaydediliyor mu?",
            answer: "Hayır. Şifreler yalnızca tarayıcınızda üretilir; sunucuya gönderilmez ve hiçbir yerde saklanmaz. Sayfayı kapattığınızda kaybolacağı için şifreyi kullanmadan önce bir parola yöneticisine kaydedin.",
        },
        {
            question: "Güçlü bir şifre kaç karakter olmalı?",
            answer: "Çoğu hesap için en az 16 karakter ve dört karakter türünün birlikte kullanılması önerilir. E-posta ve bankacılık gibi kritik hesaplarda 20 karakter ve üzeri daha güvenlidir. Şifreye bir karakter eklemek, yeni bir karakter türü eklemekten genellikle daha fazla güç kazandırır.",
        },
        {
            question: "Güç ve kırılma süresi nasıl hesaplanıyor?",
            answer: "Güç, şifrenin entropisine göre belirlenir: uzunluk × log₂(karakter havuzunun büyüklüğü). Tahmini kırılma süresi, saniyede 10 milyar tahmin yapabilen bir saldırganın şifreyi ortalama ne kadar sürede bulacağını gösterir. Gerçek süre, sitenin şifreleri nasıl sakladığına göre değişir.",
        },
        {
            question: "\"Benzer karakterleri çıkar\" seçeneği ne işe yarar?",
            answer: "0 ile O, 1 ile l ve I gibi birbirine karışabilen karakterleri şifreden çıkarır. Şifreyi elle yazmanız ya da birine okumanız gerekiyorsa işinizi kolaylaştırır. Karakter havuzu biraz küçüldüğü için gerekirse uzunluğu bir karakter artırın.",
        },
        {
            question: "Şifrelerde neden Türkçe karakter (ç, ğ, ı, ö, ş, ü) yok?",
            answer: "Pek çok site ve uygulama Türkçe karakterleri şifrede kabul etmez; farklı klavyelerde bu karakterleri yazmak da zorlaşır. Bu yüzden araç yalnızca İngilizce harfler, rakamlar ve yaygın sembolleri kullanır.",
        },
    ],
};
