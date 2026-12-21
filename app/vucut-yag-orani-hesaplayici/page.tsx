import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import YagOraniHesaplayici from "./components/YagOraniHesaplayici";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Vücut Yağ Oranı Hesaplama",
    description:
        "Boy, kilo, boyun, bel ve kalça ölçülerinizle vücut yağ oranınızı ABD Donanması yöntemiyle hesaplayın. Yağ ve yağsız kütlenizi, kategorinizi, bel/boy ve bel/kalça oranlarınızı görün.",
    path: "/vucut-yag-orani-hesaplayici",
    socialTitle: "Ücretsiz Vücut Yağ Oranı Hesaplayıcı",
    socialDescription:
        "Mezura ölçülerinizle vücut yağ oranınızı, yağsız kütlenizi ve bel oranlarınızı hesaplayın.",
});

const jsonLd = toolJsonLd({
    name: "Vücut Yağ Oranı Hesaplayıcı",
    path: "/vucut-yag-orani-hesaplayici",
    description:
        "Boy, kilo ve mezura ölçülerinden ABD Donanması (Hodgdon-Beckett) formülüyle vücut yağ oranını, yağ ve yağsız kütleyi, ACE kategorisini ve bel oranlarını hesaplayan ücretsiz araç.",
    applicationCategory: "HealthApplication",
    applicationSubCategory: "Vücut yağ oranı hesaplayıcı",
    featureList: [
        "ABD Donanması yöntemiyle vücut yağ oranı hesaplama",
        "Yağ kütlesi ve yağsız kütle",
        "ACE sınıflandırmasına göre kategori ve renkli gösterge",
        "Bel/boy ve bel/kalça oranı ile risk değerlendirmesi",
        "Erkekler için FFMI ve omuz/bel oranı",
        "Her kategoriye karşılık gelen kilo aralığı",
    ],
    faqs: rehber.faqs,
});

export default function YagOraniHesaplayiciSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="bf-page">
                <div className="bf-page-glow" aria-hidden="true" />
                <section className="bf-shell">
                    <div className="bf-heading">
                        <span className="badge badge-category">Sağlık aracı</span>
                        <h1>Vücut Yağ Oranı Hesaplayıcı</h1>
                        <p>
                            Bir mezurayla aldığınız boyun, bel ve kalça ölçülerini girin; vücut
                            yağ oranınızı, yağ ve yağsız kütlenizi ve kategorinizi anında görün.
                        </p>
                    </div>
                    <YagOraniHesaplayici />
                </section>
                <ToolGuide toolName="Vücut Yağ Oranı Hesaplayıcı" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
