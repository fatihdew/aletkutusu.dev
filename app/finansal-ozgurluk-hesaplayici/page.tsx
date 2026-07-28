import type { Metadata } from "next";
import { PiggyBank } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FinansalOzgurlukHesaplayici from "./components/FinansalOzgurlukHesaplayici";

export const metadata: Metadata = {
    title: "Finansal Özgürlük Hesaplayıcısı",
    description:
        "FIRE hedefinizi, gereken sermayeyi ve finansal özgürlüğe kalan süreyi reel getiriyle hesaplayın.",
    alternates: {
        canonical: "/finansal-ozgurluk-hesaplayici",
    },
    openGraph: {
        type: "website",
        locale: "tr_TR",
        url: "/finansal-ozgurluk-hesaplayici",
        title: "Finansal Özgürlük Hesaplayıcısı",
        description:
            "Birikim, gelir, gider, getiri ve enflasyon varsayımlarınızla FIRE yol haritanızı oluşturun.",
    },
    twitter: {
        card: "summary_large_image",
        title: "Finansal Özgürlük Hesaplayıcısı",
        description:
            "FIRE hedefinizi, gereken sermayeyi ve hedefe kalan süreyi ücretsiz hesaplayın.",
    },
};

export default function FinansalOzgurlukSayfasi() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Finansal Özgürlük Hesaplayıcısı",
        url: "https://aletkutusu.dev/finansal-ozgurluk-hesaplayici",
        description:
            "Gelir, gider, birikim, getiri ve enflasyon varsayımlarıyla finansal özgürlük hedefini hesaplayan ücretsiz FIRE aracı.",
        applicationCategory: "FinanceApplication",
        applicationSubCategory: "Finansal planlama hesaplayıcısı",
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
            "Reel ve nominal birikim projeksiyonu",
            "Lean, Coast, Barista ve Fat FIRE karşılaştırması",
            "Güvenli çekim oranı analizi",
            "Getiri ve tasarruf duyarlılık analizi",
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
            <main className="fire-page">
                <div className="fire-page-glow" aria-hidden="true" />
                <section className="fire-shell">
                    <header className="fire-hero">
                        <span className="fire-hero-icon" aria-hidden="true">
                            <PiggyBank size={24} />
                        </span>
                        <span className="badge badge-category">Finans aracı</span>
                        <h1>Finansal Özgürlük Hesaplayıcısı</h1>
                        <p>
                            Gelir, gider ve yatırım varsayımlarınızla finansal
                            bağımsızlık hedefinizi bugünün satın alma gücüyle görün.
                        </p>
                    </header>
                    <FinansalOzgurlukHesaplayici />
                </section>
            </main>
            <Footer />
        </>
    );
}
