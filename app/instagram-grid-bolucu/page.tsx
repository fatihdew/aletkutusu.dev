import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import InstagramGridBolucu from "./components/InstagramGridBolucu";

export const metadata: Metadata = {
    title: "Instagram Grid Bölücü",
    description:
        "Geniş görselinizi Instagram profilinizde tek parça görünen 3:4 postlara bölün. Görsel cihazınızdan çıkmaz.",
    alternates: {
        canonical: "/instagram-grid-bolucu",
    },
    openGraph: {
        type: "website",
        locale: "tr_TR",
        url: "/instagram-grid-bolucu",
        title: "Ücretsiz Instagram Grid Bölücü",
        description:
            "Panoramik görselleri profil ızgarasına uygun parçalara bölün, paylaşım sırasını görün ve ZIP olarak indirin.",
    },
    twitter: {
        card: "summary_large_image",
        title: "Ücretsiz Instagram Grid Bölücü",
        description:
            "Panoramik görselleri profil ızgarasına uygun parçalara bölün, paylaşım sırasını görün ve ZIP olarak indirin.",
    },
};

export default function InstagramGridBolucuSayfasi() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Instagram Grid Bölücü",
        url: "https://aletkutusu.dev/instagram-grid-bolucu",
        description:
            "Geniş görselleri Instagram profil ızgarasında tek parça görünen 3:4 postlara bölen ücretsiz araç.",
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: "Görsel bölme aracı",
        operatingSystem: "Tüm platformlar",
        browserRequirements: "JavaScript destekleyen modern bir web tarayıcısı",
        inLanguage: "tr-TR",
        isAccessibleForFree: true,
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "TRY",
        },
        featureList: [
            "2, 3, 6, 9 veya özel sayıda parçaya bölme",
            "3:4, 4:5, 1:1 ve serbest parça oranı",
            "Paylaşım sırası ve profil önizlemesi",
            "Parçaları tek tek veya ZIP olarak indirme",
        ],
        publisher: {
            "@type": "Organization",
            name: "aletkutusu.dev",
            url: "https://aletkutusu.dev",
        },
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                }}
            />
            <Navbar />
            <main className="ig-page">
                <div className="ig-page-glow" aria-hidden="true" />
                <section className="ig-shell">
                    <div className="ig-heading">
                        <span className="badge badge-category">Görsel aracı</span>
                        <h1>Instagram Grid Bölücü</h1>
                        <p>
                            Geniş görselinizi, profilinizde tek parça görünecek postlara bölün.
                            Görsel cihazınızdan dışarı çıkmaz.
                        </p>
                    </div>
                    <InstagramGridBolucu />
                </section>
            </main>
            <Footer />
        </>
    );
}
