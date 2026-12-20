import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "İçerik türünü seçin",
            text: "Bağlantı, metin, kişi kartı veya Wi-Fi sekmelerinden QR kodun içereceği bilgiyi seçin.",
        },
        {
            title: "Bilgileri girin",
            text: "Bağlantı için https:// ile başlayan tam adresi, Wi-Fi için ağ adını, şifreyi ve güvenlik türünü yazın. Önizleme siz yazdıkça güncellenir.",
        },
        {
            title: "Görünümü özelleştirin",
            text: "QR kodun ve arka planın rengini, desen ve köşe şeklini seçin. İsterseniz kodun ortasına logonuzu ekleyin.",
        },
        {
            title: "İndirin veya kopyalayın",
            text: "QR kodu PNG ya da SVG olarak indirin veya panoya kopyalayıp doğrudan bir belgeye yapıştırın.",
        },
    ],
    faqs: [
        {
            question: "Oluşturduğum QR kodun süresi doluyor mu?",
            answer: "Hayır. Bilgiler doğrudan QR kodun içine yazılır, araya bir yönlendirme hizmeti girmez. Bu yüzden kodun süresi dolmaz ve taranma sayısı sınırlanmaz. Yalnız içerik sonradan değiştirilemez; bağlantınız değişirse yeni bir kod oluşturmanız gerekir.",
        },
        {
            question: "Logo eklemek QR kodun okunmasını zorlaştırır mı?",
            answer: "Logo eklediğinizde araç en yüksek hata düzeltme seviyesine (H) geçer. Böylece kodun bir kısmı logonun altında kalsa da okunabilir. Yine de baskıdan önce kodu telefonunuzla test edin; okunmazsa logo boyutunu küçültün.",
        },
        {
            question: "Hangi renkleri seçmeliyim?",
            answer: "Kamera uygulamaları açık arka plan üzerindeki koyu kodu en kolay okur. Kod ile arka plan arasında güçlü bir kontrast bırakın. Açık renkli kod ve koyu arka plan kullanan ters renkli kodları bazı uygulamalar okuyamayabilir.",
        },
        {
            question: "PNG mi SVG mi indirmeliyim?",
            answer: "PNG yaklaşık 1024 piksel boyutundadır; web sitelerinde, sunumlarda ve sosyal medyada rahatça kullanılır. SVG vektörel bir biçimdir; kartvizit, afiş ve ambalaj gibi baskılarda her boyutta net kalır.",
        },
        {
            question: "Wi-Fi QR kodu nasıl çalışır?",
            answer: "Kod telefon kamerasıyla okutulduğunda ağ adı ve şifre otomatik olarak doldurulur; misafirleriniz şifreyi yazmadan ağa bağlanabilir. Güncel iPhone ve Android telefonlar bu biçimi kamera uygulamasıyla okuyabilir.",
        },
        {
            question: "Girdiğim bilgiler bir sunucuya gönderiliyor mu?",
            answer: "Hayır. QR kod tarayıcınızda oluşturulur. Bağlantı, kişi bilgileri, Wi-Fi şifresi ve yüklediğiniz logo cihazınızdan çıkmaz.",
        },
    ],
};
