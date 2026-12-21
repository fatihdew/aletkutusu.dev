import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz Günlük Kalori İhtiyacı Hesaplayıcı — kalori ve makro ihtiyacınızı hesaplayın";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ SAĞLIK ARACI",
        title: "Kalori İhtiyacı Hesaplayıcı",
        description:
            "Bazal metabolizmanı, günlük kalori ihtiyacını ve makro dağılımını hesapla.",
        features: ["Kilo verme ve alma hedefleri", "Makro dağılımı", "Anında sonuç"],
        visual: "calorie",
    });
}
