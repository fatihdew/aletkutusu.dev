import type { Metadata } from "next";
import { PiggyBank } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import FinansalOzgurlukHesaplayici from "./components/FinansalOzgurlukHesaplayici";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Finansal Özgürlük (FIRE) Hesaplayıcısı",
    description:
        "FIRE hedefinizi, gereken sermayeyi ve finansal özgürlüğe kalan süreyi reel getiriyle hesaplayın. Lean, Coast, Barista ve Fat FIRE senaryolarını karşılaştırın.",
    path: "/finansal-ozgurluk-hesaplayici",
    socialTitle: "Finansal Özgürlük Hesaplayıcısı",
    socialDescription:
        "Birikim, gelir, gider, getiri ve enflasyon varsayımlarınızla FIRE yol haritanızı oluşturun.",
});

const jsonLd = toolJsonLd({
    name: "Finansal Özgürlük Hesaplayıcısı",
    path: "/finansal-ozgurluk-hesaplayici",
    description:
        "Gelir, gider, birikim, getiri ve enflasyon varsayımlarıyla finansal özgürlük hedefini hesaplayan ücretsiz FIRE aracı.",
    applicationCategory: "FinanceApplication",
    applicationSubCategory: "Finansal planlama hesaplayıcısı",
    featureList: [
        "Reel ve nominal birikim projeksiyonu",
        "Lean, Coast, Barista ve Fat FIRE karşılaştırması",
        "Güvenli çekim oranı analizi",
        "Getiri ve tasarruf duyarlılık analizi",
    ],
    faqs: rehber.faqs,
});

export default function FinansalOzgurlukSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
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
                <ToolGuide toolName="Finansal Özgürlük Hesaplayıcısı" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
