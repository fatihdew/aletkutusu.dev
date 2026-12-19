'use client'
import { useMemo, useState } from "react";
import {
  Search,
  QrCode,
  PiggyBank,
  Grid3x3,
  KeyRound,
  Home as HomeIcon,
  Activity,
  Calendar,
  Ruler,
  Calculator,
  FileCode,
  Binary,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ToolCard, { type Tool } from "@/components/ToolCard";

const tools: Tool[] = [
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
    category: "Geliştirici",
    icon: KeyRound,
  },
  {
    name: "Konut Kredisi Hesaplayıcı",
    description: "Konut kredinizin aylık taksitini ve toplam faizini hesaplayın.",
    category: "Finans",
    icon: HomeIcon,
  },
  {
    name: "Vücut Kitle İndeksi Hesaplayıcı",
    description: "Boy ve kilo bilgilerinizi kullanarak vücut kitle indeksinizi öğrenin.",
    category: "Sağlık",
    icon: Activity,
  },
  {
    name: "Yaş Hesaplayıcı",
    description:
        "Doğum tarihinizden yıl, ay ve gün olarak tam yaşınızı hesaplayın.",
    category: "Araçlar",
    icon: Calendar,
  },
  {
    name: "Birim Dönüştürücü",
    description: "Uzunluk, ağırlık, sıcaklık ve daha fazlasını birimler arasında dönüştürün.",
    category: "Dönüştürücü",
    icon: Ruler,
  },
  {
    name: "Kredi Hesaplayıcı",
    description: "Her tür kredi için taksit ve faiz tutarlarını hesaplayın.",
    category: "Finans",
    icon: Calculator,
  },
  {
    name: "Markdown Önizleme",
    description: "Markdown yazın ve biçimlendirilmiş çıktıyı anında önizleyin.",
    category: "Geliştirici",
    icon: FileCode,
  },
  {
    name: "Base64 Kodlayıcı",
    description: "Metin veya dosyaları Base64 biçimine kodlayın ve çözün.",
    category: "Geliştirici",
    icon: Binary,
  },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const filteredTools = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("tr");
    if (!normalizedQuery) return tools;

    return tools.filter((tool) =>
      [tool.name, tool.description, tool.category].some((field) =>
        field.toLocaleLowerCase("tr").includes(normalizedQuery)
      )
    );
  }, [query]);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
      <>
        <Navbar />

        <main>
          <section id="home" className="hero">
            <div className="hero-glow" aria-hidden="true" />
            <div className="hero-inner">
              <h1 className="hero-title fade-in">
                Günlük İhtiyaçlar İçin Ücretsiz Araçlar
              </h1>
              <p className="hero-subtitle fade-in fade-in-delay-1">
                Hızlı, sade ve ücretsiz araçlardan oluşan büyüyen bir koleksiyon —
                üyelik yok, karmaşa yok, yalnızca çalışan araçlar.
              </p>

              <form
                  className="hero-search fade-in fade-in-delay-2"
                  role="search"
                  onSubmit={submitSearch}
              >
                <label htmlFor="tool-search" className="sr-only">
                  Araçlarda ara
                </label>
                <Search size={18} className="hero-search-icon" aria-hidden="true" />
                <input
                    id="tool-search"
                    type="text"
                    placeholder="Araçlarda ara..."
                    className="hero-search-input"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    autoComplete="off"
                />
                <button type="submit" className="btn btn-primary hero-search-btn">
                  Ara
                </button>
              </form>

              <p className="hero-meta fade-in fade-in-delay-3">
                {query.trim()
                  ? `${filteredTools.length} araç bulundu`
                  : `${tools.length} ücretsiz araç mevcut`}
              </p>
            </div>
          </section>

          <section id="tools" className="tools-section">
            <div className="section-inner">
              <div className="section-header">
                <h2 className="section-title">Popüler Araçlar</h2>
                <p className="section-subtitle">
                  İhtiyaç duyduğunuz her an kullanıma hazır pratik araçlar.
                </p>
              </div>

              <div className="tools-grid" id="categories">
                {filteredTools.map((tool) => (
                    <ToolCard key={tool.name} {...tool} />
                ))}
              </div>
              {filteredTools.length === 0 && (
                <div className="tools-empty" role="status">
                  <Search size={28} aria-hidden="true" />
                  <h3>Araç bulunamadı</h3>
                  <p>
                    Farklı bir araç adı veya kategori deneyin ya da aramayı temizleyin.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setQuery("")}
                  >
                    Aramayı temizle
                  </button>
                </div>
              )}
            </div>
          </section>

          <section id="about" className="cta-section">
            <div className="cta-card">
              <h2 className="cta-title">Yeni Araçlar Çok Yakında</h2>
              <p className="cta-subtitle">
                Yeni ve ücretsiz çevrimiçi araçlar eklemeye devam ediyoruz.
              </p>
              <div className="cta-actions">
                <a href="#tools" className="btn btn-primary">
                  Tüm Araçlara Göz At
                </a>
                <a
                  href="mailto:iletisim@aletkutusu.dev?subject=Ara%C3%A7%20%C3%96nerisi"
                  className="btn btn-secondary"
                >
                  Araç Öner
                </a>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </>
  );
}
