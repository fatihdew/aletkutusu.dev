import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz Markdown Önizleme — Markdown yazın, sonucu canlı görün";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ GELİŞTİRİCİ ARACI",
        title: "Markdown Önizleme",
        description:
            "Markdown yaz, biçimlendirilmiş hâlini canlı gör; HTML'ye çevir veya indir.",
        features: ["Canlı önizleme", "Tablo ve görev listesi", "HTML dışa aktarma"],
        visual: "markdown",
    });
}
