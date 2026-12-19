import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Instagram Grid Bölücü — geniş görselleri profilde bütün görünen postlara böl";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ GÖRSEL ARACI",
        title: "Instagram Grid Bölücü",
        description:
            "Geniş görselini profilinde tek parça görünen 3:4 postlara böl.",
        features: ["Paylaşım sırası", "Profil önizlemesi", "ZIP indirme"],
        visual: "grid",
    });
}
