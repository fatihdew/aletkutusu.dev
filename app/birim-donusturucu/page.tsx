import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import ToolGuide from "@/components/ToolGuide";
import { pageMetadata, toolJsonLd } from "@/utils/site";
import BirimDonusturucu from "./components/BirimDonusturucu";
import { rehber } from "./rehber";

export const metadata: Metadata = pageMetadata({
    title: "Birim Dönüştürücü – Birim Çevirme",
    description:
        "Uzunluk, ağırlık, sıcaklık, alan, hacim, hız, zaman, veri, basınç ve enerji birimlerini anında çevirin. İnç–cm, kg–lb ve °C–°F gibi dönüşümler ücretsiz.",
    path: "/birim-donusturucu",
    socialTitle: "Ücretsiz Birim Dönüştürücü",
    socialDescription:
        "10 kategoride birimleri anında çevirin; değerinizin tüm birimlerdeki karşılığını görün.",
});

const jsonLd = toolJsonLd({
    name: "Birim Dönüştürücü",
    path: "/birim-donusturucu",
    description:
        "Uzunluk, ağırlık, sıcaklık, alan, hacim, hız, zaman, veri, basınç ve enerji birimleri arasında dönüşüm yapan ücretsiz araç.",
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: "Birim dönüştürücü",
    featureList: [
        "10 kategoride 69 birim",
        "Metrik ve Amerikan/İngiliz birimleri",
        "Dönüm, dekar ve hektar gibi alan birimleri",
        "Değerin tüm birimlerdeki karşılığı",
        "Virgüllü veya noktalı ondalık giriş",
    ],
    faqs: rehber.faqs,
});

export default function BirimDonusturucuSayfasi() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="uc-page">
                <div className="uc-page-glow" aria-hidden="true" />
                <section className="uc-shell">
                    <div className="uc-heading">
                        <span className="badge badge-category">Dönüştürücü aracı</span>
                        <h1>Birim Dönüştürücü</h1>
                        <p>
                            Uzunluk, ağırlık, sıcaklık ve daha fazlasını birimler arasında
                            anında çevirin.
                        </p>
                    </div>
                    <BirimDonusturucu />
                </section>
                <ToolGuide toolName="Birim Dönüştürücü" {...rehber} />
            </main>
            <Footer />
        </>
    );
}
