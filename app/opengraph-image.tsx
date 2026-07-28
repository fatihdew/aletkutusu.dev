import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev — Günlük ihtiyaçlar için ücretsiz çevrimiçi araçlar";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ ÇEVRİMİÇİ ARAÇLAR",
        title: "Günlük İhtiyaçlar İçin Ücretsiz Araçlar",
        description:
            "Hızlı, sade ve üyelik gerektirmeyen pratik araçları tek yerde kullan.",
        features: ["Hızlı", "Ücretsiz", "Üyeliksiz"],
        visual: "tools",
    });
}
