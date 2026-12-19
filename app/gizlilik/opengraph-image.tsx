import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Gizlilik — Verileriniz cihazınızda kalır";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "GİZLİLİK",
        title: "Verileriniz Cihazınızda Kalır",
        description:
            "aletkutusu.dev araçları bilgilerinizi tarayıcınızda işler; sunucuya göndermez.",
        features: ["Çerez yok", "İzleme yok", "Üyelik yok"],
        visual: "tools",
    });
}
