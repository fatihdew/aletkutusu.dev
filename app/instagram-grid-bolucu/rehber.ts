import type { ToolGuideContent } from "@/components/ToolGuide";

export const rehber: ToolGuideContent = {
    steps: [
        {
            title: "Görselinizi yükleyin",
            text: "Bir dosya seçin ya da görseli sayfaya sürükleyip bırakın veya yapıştırın. JPG, PNG ve WebP görseller desteklenir.",
        },
        {
            title: "Kaça bölüneceğini seçin",
            text: "2, 3, 6 veya 9 parçalık hazır seçeneklerden birini seçin ya da en fazla 10 sütun ve 10 satırlık özel bir ızgara oluşturun.",
        },
        {
            title: "Kesimi ayarlayın",
            text: "Izgarayı sürükleyerek taşıyın, köşelerinden çekerek boyutlandırın. Parça oranını 3:4, 4:5, 1:1 veya serbest olarak seçin.",
        },
        {
            title: "İndirin ve sırayla paylaşın",
            text: "Parçaları JPG ya da PNG olarak tek tek veya ZIP hâlinde indirin. Paylaşmaya 1 numaralı parçadan başlayın.",
        },
    ],
    faqs: [
        {
            question: "Parçaları hangi sırayla paylaşmalıyım?",
            answer: "Instagram en yeni postu profilin sol üstüne koyar. Bu yüzden 1 numaralı parçayı ilk, en yüksek numaralı parçayı en son paylaşın. Dosya adları da paylaşım sırasına göre numaralıdır.",
        },
        {
            question: "Parçalar neden 3:4 oranında hazırlanıyor?",
            answer: "Instagram profil ızgarası postları kare yerine 3:4 oranındaki dikey önizlemelerle gösterir. 3:4 parçalar profilinizde kesilmeden yan yana birleşir. İsterseniz 4:5, 1:1 veya serbest oranı da seçebilirsiniz.",
        },
        {
            question: "Paylaşırken görsel kırpılıyor, ne yapmalıyım?",
            answer: "Instagram'ın kırpma ekranında görselin tamamının (3:4) göründüğünden emin olun. Varsayılan kırpma parçanın kenarlarını kesebilir ve mozaikte kaymalara yol açabilir.",
        },
        {
            question: "Sabitlenmiş postlar mozaiği bozar mı?",
            answer: "Evet. Sabitlenmiş postlar profilin en üstünde kalır ve mozaiği kaydırır. Mozaiğin sonradan da düzgün kalması için yeni paylaşımlarınızı 3'ün katları hâlinde yapın.",
        },
        {
            question: "Parçalar hangi çözünürlükte indirilir?",
            answer: "Her parça varsayılan olarak Instagram'a uygun 1080 piksel genişliğinde hazırlanır. Orijinal piksel seçeneğiyle kaynak görselin çözünürlüğünü de koruyabilirsiniz.",
        },
        {
            question: "Görselim bir sunucuya yükleniyor mu?",
            answer: "Hayır. Kesme, önizleme ve ZIP oluşturma tarayıcınızda yapılır; görseliniz cihazınızdan çıkmaz. iPhone'daki HEIC fotoğrafları tarayıcınız açamazsa önce JPG veya PNG olarak kaydedin.",
        },
    ],
};
