import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz Vücut Kitle İndeksi Hesaplayıcı — VKİ'nizi hesaplayın";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ SAĞLIK ARACI",
        title: "VKİ Hesaplayıcı",
        description:
            "Boy ve kilonla vücut kitle indeksini hesapla, normal kilo aralığını gör.",
        features: ["WHO sınıflandırması", "Normal kilo aralığı", "Anında sonuç"],
        visual: "bmi",
    });
}
