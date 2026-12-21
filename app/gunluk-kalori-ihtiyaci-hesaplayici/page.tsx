import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import KaloriHesaplayici from "./components/KaloriHesaplayici";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Günlük Kalori İhtiyacı Hesaplama",
    description:
        "Yaş, boy, kilo ve aktivite düzeyinize göre bazal metabolizmanızı ve günlük kalori ihtiyacınızı hesaplayın. Kilo verme, koruma ve alma hedefleri için kalori ile makro dağılımını görün.",
    path: "/gunluk-kalori-ihtiyaci-hesaplayici",
    socialTitle: "Ücretsiz Günlük Kalori İhtiyacı Hesaplayıcı",
    socialDescription:
        "Bazal metabolizmanızı, günlük kalori ihtiyacınızı ve hedefinize göre protein, yağ ve karbonhidrat miktarlarını hesaplayın.",
});

const jsonLd = toolJsonLd({
    name: "Günlük Kalori İhtiyacı Hesaplayıcı",
    path: "/gunluk-kalori-ihtiyaci-hesaplayici",
    description:
        "Mifflin-St Jeor, Harris-Benedict ve Katch-McArdle formülleriyle bazal metabolizmayı, aktivite düzeyine göre günlük kalori ihtiyacını ve kilo hedeflerine göre kalori ile makro dağılımını hesaplayan ücretsiz araç.",
    applicationCategory: "HealthApplication",
    applicationSubCategory: "Kalori ihtiyacı hesaplayıcı",
    featureList: [
        "Bazal metabolizma hızı (BMR) hesaplama",
        "Aktivite düzeyine göre günlük kalori ihtiyacı (TDEE)",
        "Kilo verme, koruma ve alma hedeflerine göre günlük kalori",
        "Protein, yağ ve karbonhidrat dağılımı",
        "Günlük lif ve su ihtiyacı tahmini",
        "Mifflin-St Jeor, Harris-Benedict ve Katch-McArdle karşılaştırması",
    ],
    faqs: rehber.faqs,
});

export default function KaloriHesaplayiciSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="cal-page">
                <div className="cal-page-glow" aria-hidden="true" />
                <section className="cal-shell">
                    <div className="cal-heading">
                        <span className="badge badge-category">Sağlık aracı</span>
                        <h1>Günlük Kalori İhtiyacı Hesaplayıcı</h1>
                        <p>
                            Bilgilerinizi girin; bazal metabolizmanızı, günlük kalori
                            ihtiyacınızı ve hedefinize göre ne kadar protein, yağ ve
                            karbonhidrat almanız gerektiğini anında görün.
                        </p>
                    </div>
                    <KaloriHesaplayici />
                </section>
                <ToolGuide toolName="Günlük Kalori İhtiyacı Hesaplayıcı" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
