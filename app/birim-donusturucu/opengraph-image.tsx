import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz Birim Dönüştürücü — birimleri anında çevirin";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ DÖNÜŞTÜRÜCÜ",
        title: "Birim Dönüştürücü",
        description:
            "Uzunluk, ağırlık, sıcaklık ve daha fazlasını birimler arasında anında çevir.",
        features: ["10 kategori", "69 birim", "Anında sonuç"],
        visual: "units",
    });
}
