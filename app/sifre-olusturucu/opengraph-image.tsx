import {
    createOpenGraphImage,
    openGraphImageSize,
} from "@/utils/open-graph-image";

export const alt =
    "aletkutusu.dev Ücretsiz Şifre Oluşturucu — güçlü ve rastgele şifreler oluştur";
export const size = openGraphImageSize;
export const contentType = "image/png";

export default function Image() {
    return createOpenGraphImage({
        badge: "ÜCRETSİZ GÜVENLİK ARACI",
        title: "Şifre Oluşturucu",
        description:
            "Güçlü ve rastgele şifreler oluştur, gücünü ve kırılma süresini gör.",
        features: ["Kriptografik rastgelelik", "4–128 karakter", "Tarayıcıda üretim"],
        visual: "password",
    });
}
