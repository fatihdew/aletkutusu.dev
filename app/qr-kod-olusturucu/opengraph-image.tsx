import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz QR Kod Oluşturucu — QR kodunu anında oluştur";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ QR KOD ARACI",
        title: "QR Kod Oluşturucu",
        description:
            "Bağlantı, metin, kişi ve Wi-Fi bilgileri için özel QR kodunu oluştur.",
        features: ["Renk özelleştirme", "Logo desteği", "Anında indirme"],
        visual: "qr",
    });
}
