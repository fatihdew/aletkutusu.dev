import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz Vücut Yağ Oranı Hesaplayıcı — yağ oranınızı hesaplayın";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ SAĞLIK ARACI",
        title: "Vücut Yağ Oranı Hesaplayıcı",
        description:
            "Mezura ölçülerinle yağ oranını, yağsız kütleni ve bel oranlarını hesapla.",
        features: ["ABD Donanması yöntemi", "Yağsız kütle", "Anında sonuç"],
        visual: "bodyfat",
    });
}
