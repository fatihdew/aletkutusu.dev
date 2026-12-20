import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz PDF Dönüştürücü — Word, PowerPoint ve Excel'i PDF'e çevirin";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ DÖNÜŞTÜRÜCÜ",
        title: "PDF Dönüştürücü",
        description:
            "Word, PowerPoint, Excel ve görselleri tarayıcında PDF'e çevir; dosyaların cihazından çıkmaz.",
        features: ["DOCX · PPTX · XLSX", "Görselleri birleştirme", "Sunucuya yükleme yok"],
        visual: "pdf",
    });
}
