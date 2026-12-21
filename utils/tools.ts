import {
  QrCode,
  PiggyBank,
  Grid3x3,
  KeyRound,
  Activity,
  Ruler,
  FileCode,
  FileOutput,
  Flame,
  PersonStanding,
} from "lucide-react";
import type { Tool } from "@/components/ToolCard";

export const tools: Tool[] = [
  {
    name: "QR Kod Oluşturucu",
    description:
        "Bağlantı, metin ve kişi bilgileri için saniyeler içinde özel QR kodlar oluşturun.",
    category: "Araçlar",
    icon: QrCode,
    href: "/qr-kod-olusturucu",
    comingSoon: false,
  },
  {
    name: "Finansal Özgürlük Hesaplayıcı",
    description:
        "Finansal bağımsızlığa ulaşmanızın kaç yıl süreceğini tahmin edin.",
    category: "Finans",
    icon: PiggyBank,
    href: "/finansal-ozgurluk-hesaplayici",
    comingSoon: false,
  },
  {
    name: "Instagram Grid Bölücü",
    description:
        "Geniş görselinizi profilinizde tek parça görünen Instagram postlarına bölün.",
    category: "Görsel",
    icon: Grid3x3,
    href: "/instagram-grid-bolucu",
    comingSoon: false,
  },
  {
    name: "Şifre Oluşturucu",
    description:
        "Güvenlik ihtiyaçlarınıza uygun güçlü ve rastgele şifreler oluşturun.",
    category: "Güvenlik",
    icon: KeyRound,
    href: "/sifre-olusturucu",
    comingSoon: false,
  },
  {
    name: "Vücut Kitle İndeksi Hesaplayıcı",
    description: "Boy ve kilo bilgilerinizi kullanarak vücut kitle indeksinizi öğrenin.",
    category: "Sağlık",
    icon: Activity,
    href: "/vucut-kitle-indeksi-hesaplayici",
    comingSoon: false,
  },
  {
    name: "Günlük Kalori İhtiyacı Hesaplayıcı",
    description:
        "Bazal metabolizmanızı, günlük kalori ihtiyacınızı ve makro dağılımınızı hesaplayın.",
    category: "Sağlık",
    icon: Flame,
    href: "/gunluk-kalori-ihtiyaci-hesaplayici",
    comingSoon: false,
  },
  {
    name: "Vücut Yağ Oranı Hesaplayıcı",
    description:
        "Boyun, bel ve kalça ölçülerinizle vücut yağ oranınızı ve yağsız kütlenizi hesaplayın.",
    category: "Sağlık",
    icon: PersonStanding,
    href: "/vucut-yag-orani-hesaplayici",
    comingSoon: false,
  },
  {
    name: "Birim Dönüştürücü",
    description: "Uzunluk, ağırlık, sıcaklık ve daha fazlasını birimler arasında dönüştürün.",
    category: "Dönüştürücü",
    icon: Ruler,
    href: "/birim-donusturucu",
    comingSoon: false,
  },
  {
    name: "Markdown Önizleme",
    description: "Markdown yazın ve biçimlendirilmiş çıktıyı anında önizleyin.",
    category: "Geliştirici",
    icon: FileCode,
    href: "/markdown-onizleme",
    comingSoon: false,
  },
  {
    name: "PDF Dönüştürücü",
    description:
        "Word, PowerPoint, Excel ve görselleri dosyalarınızı yüklemeden PDF'e dönüştürün.",
    category: "Dönüştürücü",
    icon: FileOutput,
    href: "/pdf-donusturucu",
    comingSoon: false,
    fullPageLoad: true,
  },
];
