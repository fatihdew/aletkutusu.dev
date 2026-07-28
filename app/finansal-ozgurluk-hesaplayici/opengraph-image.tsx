import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Finansal Özgürlük Hesaplayıcısı — FIRE hedefini hesapla";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ FİNANS ARACI",
        title: "Finansal Özgürlük Hesaplayıcısı",
        description:
            "FIRE hedefini ve özgürlüğe kalan süreyi bugünün satın alma gücüyle gör.",
        features: [
            "Reel getiri",
            "FIRE kategorileri",
            "Duyarlılık analizi",
        ],
        visual: "chart",
    });
}
